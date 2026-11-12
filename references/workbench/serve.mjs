#!/usr/bin/env node
// xiaobai 工作台服务器:零依赖,Node 18+。两种用法,都在项目根目录下运行:
//
//   node <skill>/references/workbench/serve.mjs --project [--port 8780]     项目控制台(推荐)
//   node <skill>/references/workbench/serve.mjs <工作台目录> [--port 8780]   只开一个工作台
//
// 一个工作台目录里放 board.json(AI 写),notes.json / decisions.json(双方写),events.jsonl(AI 追加)。
//
// 单工作台模式的路由:
//   GET  /                     页面模板(本文件旁的 workbench.html)
//   GET  /api/board            board.json
//   GET  /api/events           events.jsonl 解析成数组,坏行跳过
//   GET  /api/notes|decisions  列表
//   POST /api/notes|decisions  按 id 合并一条;带 "deleted": true 则删除
//   GET  /files/<相对路径>      项目根目录下的只读文件(md、diff、截图、自由块 HTML)
//
// 项目模式在此之上:
//   GET  /                     控制台首页(同一个模板,探测到 /api/console 就渲染首页)
//   GET  /api/console          扫描 tmp/xiaobai/ 下的产物算出的首页数据
//   GET|POST /api/notes|decisions  首页自己的存储:tmp/xiaobai/console/
//   /t/<kind>/<slug>/...       某个任务的工作台,路由同单工作台模式。kind 是 feature-loop 或 workbench
//
// 只监听 127.0.0.1;校验 Host 头防 DNS 重绑定;写接口要求 application/json,跨站页面无法直接提交。
// 服务器只读写文件,不执行任何外部命令。
import { createServer } from "node:http";
import { readFile, writeFile, rename, mkdir, readdir, stat } from "node:fs/promises";
import { existsSync, statSync, realpathSync } from "node:fs";
import { dirname, join, resolve, relative, extname, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(HERE, "workbench.html");
const STORES = new Set(["notes", "decisions"]);
const MAX_BODY = 1_000_000;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".diff": "text/plain; charset=utf-8", ".patch": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml",
};

const args = process.argv.slice(2);
const portFlag = args.indexOf("--port");
const firstPort = portFlag >= 0 ? Number(args[portFlag + 1]) : 8780;
let port = firstPort;
const PROJECT = args.includes("--project");
const boardArg = args.find((a, i) => !a.startsWith("--") && !(portFlag >= 0 && i === portFlag + 1));
if (!PROJECT && !boardArg) {
  console.error("用法: node serve.mjs --project [--port 8780]   或   node serve.mjs <工作台目录> [--port 8780]   (在项目根目录下运行)");
  process.exit(2);
}
const ROOT = process.cwd();
const XB = join(ROOT, "tmp", "xiaobai");
const CONSOLE = join(XB, "console");
const BOARD = PROJECT ? null : resolve(ROOT, boardArg);
if (BOARD && !inside(ROOT, BOARD)) {
  console.error(`工作台目录必须在当前目录 ${ROOT} 之内`);
  process.exit(2);
}
if (BOARD) await mkdir(BOARD, { recursive: true });

function inside(root, p) {
  const rel = relative(root, p);
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel));
}

// ---------- 一个工作台目录的读写 ----------
async function readList(dir, name) {
  try {
    const data = JSON.parse(await readFile(join(dir, name + ".json"), "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// 写临时文件再改名,进程中途崩溃也不会留下半个文件。
async function writeList(dir, name, items) {
  await mkdir(dir, { recursive: true });
  const file = join(dir, name + ".json");
  const temp = join(dir, `.${name}-${process.pid}-${Date.now()}.json`);
  await writeFile(temp, JSON.stringify(items, null, 2) + "\n", "utf8");
  await rename(temp, file);
}

// 同一进程内串行化写操作,避免两次 POST 交错丢数据。
let queue = Promise.resolve();
function serial(fn) {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

async function upsert(dir, name, item) {
  return serial(async () => {
    const items = await readList(dir, name);
    const i = items.findIndex((x) => x.id === item.id);
    if (item.deleted) {
      if (i >= 0) items.splice(i, 1);
    } else if (i >= 0) {
      items[i] = { ...items[i], ...item };
    } else {
      items.push(item);
    }
    await writeList(dir, name, items);
    return items.length;
  });
}

async function readEvents(dir) {
  try {
    const text = await readFile(join(dir, "events.jsonl"), "utf8");
    return text.split("\n").flatMap((line) => {
      try {
        return line.trim() ? [JSON.parse(line)] : [];
      } catch {
        return [];
      }
    });
  } catch {
    return [];
  }
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return null;
  }
}

// ---------- 项目模式:扫描产物 ----------
const ARTIFACTS = ["intent", "spec", "plan", "verify"];

// 只认产物 frontmatter 里 `key: value` 的简单行,值后面的 `# 注释` 去掉。
function frontmatter(text) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const meta = {};
  if (lines[0] !== "---") return { meta, body: lines };
  const end = lines.indexOf("---", 1);
  if (end < 0) return { meta, body: lines };
  for (const l of lines.slice(1, end)) {
    const m = l.match(/^([\w-]+):\s*(.*)$/);
    if (m) meta[m[1]] = m[2].replace(/(^|\s+)#.*$/, "").trim(); // 空值后面跟注释时,整段都是注释
  }
  return { meta, body: lines.slice(end + 1) };
}

function titleOf(body) {
  const h = body.find((l) => /^#\s+/.test(l));
  return h ? h.replace(/^#\s+/, "").replace(/^[^::]{1,8}[::]\s*/, "").trim() : "";
}

// plan.md 里某一节(「新模式与单向门」「偏离附记」)的条目;"无"开头的和模板占位不算。
function sectionItems(body, heading) {
  const i = body.findIndex((l) => l.startsWith("## ") && l.slice(3).trim().startsWith(heading));
  if (i < 0) return [];
  const out = [];
  for (const l of body.slice(i + 1)) {
    if (/^##\s/.test(l)) break;
    const t = l.replace(/^\s*[-*]\s+/, "").trim();
    if (!t || t.startsWith("<") || /^无/.test(t)) continue;
    out.push(t);
  }
  return out;
}

async function subdirs(dir) {
  try {
    return (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory() && !d.name.startsWith(".")).map((d) => d.name);
  } catch {
    return [];
  }
}

// kind/slug -> 工作台目录;不存在返回 null。
function boardDir(kind, slug) {
  if (!/^[\w-][\w.-]*$/.test(slug)) return null; // 不允许 . 和 .. 这类名字
  let dir = null;
  if (kind === "feature-loop" && existsSync(join(XB, "feature-loop", slug))) dir = join(XB, "feature-loop", slug, "board");
  if (kind === "workbench" && existsSync(join(XB, "workbench", slug, "board.json"))) dir = join(XB, "workbench", slug);
  return dir && inside(XB, dir) ? dir : null;
}

async function gateState(dir) {
  const board = await readJson(join(dir, "board.json"));
  if (!board) return null;
  const decisions = await readList(dir, "decisions");
  const gates = decisions.filter((d) => d.kind === "gate");
  const g = board.gate;
  const verdict = g ? (decisions.find((d) => d.id === "gate:" + g.key) || {}).value || "" : "";
  return {
    title: board.title || "",
    gate: g ? { key: g.key, label: g.label || g.key, verdict } : null,
    history: gates.map((d) => ({ key: d.key, value: d.value, note: d.note || "", at: d.updatedAt || "" })),
    lastEvent: (await readEvents(dir)).slice(-1)[0] || null,
  };
}

async function scanProject() {
  const tasks = [];
  for (const slug of await subdirs(join(XB, "feature-loop"))) {
    const dir = join(XB, "feature-loop", slug);
    const t = { kind: "feature-loop", slug, title: "", level: "", artifacts: [], patterns: [], deviations: [], updatedAt: 0, acceptedAt: "", board: null };
    for (const name of ARTIFACTS) {
      const file = join(dir, name + ".md");
      if (!existsSync(file)) continue;
      const text = await readFile(file, "utf8");
      const { meta, body } = frontmatter(text);
      const mtime = (await stat(file)).mtimeMs;
      t.updatedAt = Math.max(t.updatedAt, mtime);
      t.artifacts.push({ name, path: relative(ROOT, file).split(sep).join("/"), status: meta.status || "", review: meta.review || "", mtime: new Date(mtime).toISOString() });
      if (name === "intent") { t.title = titleOf(body); t.level = meta.level || ""; }
      if (name === "plan") { t.patterns = sectionItems(body, "新模式与单向门"); t.deviations = sectionItems(body, "偏离附记"); }
      // 验收时间取 verify.md:它不参与事后审阅,AI 同步其他产物的 frontmatter 不会改动它
      if (name === "verify") t.acceptedAt = new Date(mtime).toISOString();
    }
    t.board = await gateState(join(dir, "board"));
    if (!t.title && t.board) t.title = t.board.title;
    t.accepted = t.artifacts.length > 0 && t.artifacts.every((a) => a.status === "accepted");
    tasks.push(t);
  }
  for (const slug of await subdirs(join(XB, "workbench"))) {
    const dir = join(XB, "workbench", slug);
    const board = await gateState(dir);
    if (!board) continue;
    const mtime = (await stat(join(dir, "board.json"))).mtimeMs;
    tasks.push({ kind: "workbench", slug, title: board.title, level: "", artifacts: [], patterns: [], deviations: [], updatedAt: mtime, acceptedAt: "", board, accepted: false });
  }
  tasks.sort((a, b) => b.updatedAt - a.updatedAt);
  for (const t of tasks) t.updatedAt = new Date(t.updatedAt).toISOString();
  return { root: ROOT.split(sep).pop(), tasks };
}

// ---------- HTTP ----------
function send(res, status, body, type = "application/json; charset=utf-8") {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === "string" ? body : JSON.stringify(body));
  res.writeHead(status, { "Content-Type": type, "Content-Length": buf.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(buf);
}

function readBody(req) {
  return new Promise((ok, fail) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        fail(new Error("too large"));
        req.destroy();
      } else chunks.push(c);
    });
    req.on("end", () => ok(Buffer.concat(chunks).toString("utf8")));
    req.on("error", fail);
  });
}

// 一个工作台(或控制台首页)的 api 与 files 路由;rest 是去掉前缀后的路径。
async function serveBoard(req, res, dir, rest, { home = false } = {}) {
  if (req.method === "GET" && rest === "/") return send(res, 200, await readFile(TEMPLATE), TYPES[".html"]);
  if (home && req.method === "GET" && rest === "/api/console") return send(res, 200, await scanProject());
  if (!home && req.method === "GET" && rest === "/api/board") {
    const file = join(dir, "board.json");
    return existsSync(file) ? send(res, 200, await readFile(file)) : send(res, 404, { error: "board.json not found" });
  }
  if (!home && req.method === "GET" && rest === "/api/events") return send(res, 200, await readEvents(dir));

  const store = rest.startsWith("/api/") ? rest.slice(5) : "";
  if (STORES.has(store)) {
    if (req.method === "GET") return send(res, 200, await readList(dir, store));
    if (req.method === "POST") {
      if (!(req.headers["content-type"] || "").startsWith("application/json")) return send(res, 415, { error: "need application/json" });
      let item;
      try {
        item = JSON.parse(await readBody(req));
      } catch {
        return send(res, 400, { error: "invalid JSON" });
      }
      if (!item || typeof item !== "object" || Array.isArray(item) || typeof item.id !== "string" || !item.id)
        return send(res, 400, { error: "expected one object with a string id" });
      const count = await upsert(dir, store, item);
      console.log(`saved ${relative(ROOT, join(dir, store + ".json"))} (${count})`);
      return send(res, 200, { ok: true, count });
    }
  }

  if (req.method === "GET" && rest.startsWith("/files/")) {
    const file = resolve(ROOT, rest.slice("/files/".length));
    // realpath 防止符号链接指到项目外。
    if (!existsSync(file) || !inside(realpathSync(ROOT), realpathSync(file)) || !statSync(file).isFile())
      return send(res, 404, { error: "not found" });
    return send(res, 200, await readFile(file), TYPES[extname(file).toLowerCase()] || "application/octet-stream");
  }
  send(res, 404, { error: "not found" });
}

const server = createServer(async (req, res) => {
  try {
    const host = (req.headers.host || "").replace(/:\d+$/, "");
    if (host !== "127.0.0.1" && host !== "localhost") return send(res, 403, { error: "bad host" });
    const url = new URL(req.url, "http://127.0.0.1");
    const path = decodeURIComponent(url.pathname);

    if (!PROJECT) return await serveBoard(req, res, BOARD, path);

    const m = path.match(/^\/t\/([\w-]+)\/([^/]+)(\/.*)?$/);
    if (m) {
      const dir = boardDir(m[1], m[2]);
      if (!dir) return send(res, 404, { error: "unknown task" });
      // 任务页的请求都用相对路径,所以地址必须以 / 结尾。
      if (!m[3]) { res.writeHead(301, { Location: `/t/${m[1]}/${encodeURIComponent(m[2])}/` }); return res.end(); }
      return await serveBoard(req, res, dir, m[3]);
    }
    return await serveBoard(req, res, CONSOLE, path, { home: true });
  } catch (err) {
    send(res, 500, { error: String(err.message || err) });
  }
});

// 端口被占就顺延,最多试 20 个。
server.on("error", (err) => {
  if (err.code === "EADDRINUSE" && port - firstPort < 20) {
    port += 1;
    server.listen(port, "127.0.0.1");
  } else throw err;
});
server.listen(port, "127.0.0.1", async () => {
  if (PROJECT) {
    // 记下端口,AI 下次先读这个文件复用正在跑的服务器。
    await mkdir(CONSOLE, { recursive: true });
    await writeFile(join(CONSOLE, "server.json"), JSON.stringify({ port, pid: process.pid, startedAt: new Date().toISOString() }) + "\n");
    console.log(`xiaobai 控制台: http://127.0.0.1:${port}/`);
    console.log(`任务页: http://127.0.0.1:${port}/t/<feature-loop|workbench>/<slug>/`);
  } else {
    console.log(`xiaobai 工作台: http://127.0.0.1:${port}/`);
    console.log(`数据目录: ${relative(ROOT, BOARD) || "."}`);
  }
});
