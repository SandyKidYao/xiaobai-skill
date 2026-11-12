#!/usr/bin/env node
// xiaobai 工作台服务器:零依赖,Node 18+。
//
//   cd <项目根目录>
//   node <skill>/references/workbench/serve.mjs <工作台目录> [--port 8780]
//
// 工作台目录里放 board.json(AI 写),notes.json / decisions.json(双方写),events.jsonl(AI 追加)。
// 路由:
//   GET  /                     工作台模板(本文件旁的 workbench.html)
//   GET  /api/board            board.json
//   GET  /api/events           events.jsonl 解析成数组,坏行跳过
//   GET  /api/notes|decisions  列表
//   POST /api/notes|decisions  按 id 合并一条;带 "deleted": true 则删除
//   GET  /files/<相对路径>      项目根目录下的只读文件(md、截图、自由块 HTML)
// 只监听 127.0.0.1;校验 Host 头防 DNS 重绑定;写接口要求 application/json,跨站页面无法直接提交。
import { createServer } from "node:http";
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { existsSync, statSync, realpathSync } from "node:fs";
import { dirname, join, resolve, relative, extname, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(HERE, "workbench.html");
const STORES = new Set(["notes", "decisions"]);
const MAX_BODY = 1_000_000;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml",
};

const args = process.argv.slice(2);
const portFlag = args.indexOf("--port");
const firstPort = portFlag >= 0 ? Number(args[portFlag + 1]) : 8780;
let port = firstPort;
const boardArg = args.find((a, i) => !a.startsWith("--") && !(portFlag >= 0 && i === portFlag + 1));
if (!boardArg) {
  console.error("用法: node serve.mjs <工作台目录> [--port 8780]   (在项目根目录下运行)");
  process.exit(2);
}
const ROOT = process.cwd();
const BOARD = resolve(ROOT, boardArg);
if (!inside(ROOT, BOARD)) {
  console.error(`工作台目录必须在当前目录 ${ROOT} 之内`);
  process.exit(2);
}
await mkdir(BOARD, { recursive: true });

function inside(root, p) {
  const rel = relative(root, p);
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel));
}

async function readList(name) {
  try {
    const data = JSON.parse(await readFile(join(BOARD, name + ".json"), "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// 写临时文件再改名,进程中途崩溃也不会留下半个文件。
async function writeList(name, items) {
  const file = join(BOARD, name + ".json");
  const temp = join(BOARD, `.${name}-${process.pid}-${Date.now()}.json`);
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

async function upsert(name, item) {
  return serial(async () => {
    const items = await readList(name);
    const i = items.findIndex((x) => x.id === item.id);
    if (item.deleted) {
      if (i >= 0) items.splice(i, 1);
    } else if (i >= 0) {
      items[i] = { ...items[i], ...item };
    } else {
      items.push(item);
    }
    await writeList(name, items);
    return items.length;
  });
}

async function readEvents() {
  try {
    const text = await readFile(join(BOARD, "events.jsonl"), "utf8");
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

const server = createServer(async (req, res) => {
  try {
    const host = (req.headers.host || "").replace(/:\d+$/, "");
    if (host !== "127.0.0.1" && host !== "localhost") return send(res, 403, { error: "bad host" });
    const url = new URL(req.url, "http://127.0.0.1");
    const path = decodeURIComponent(url.pathname);

    if (req.method === "GET" && path === "/") return send(res, 200, await readFile(TEMPLATE), TYPES[".html"]);
    if (req.method === "GET" && path === "/api/board") {
      const file = join(BOARD, "board.json");
      return existsSync(file) ? send(res, 200, await readFile(file)) : send(res, 404, { error: "board.json not found" });
    }
    if (req.method === "GET" && path === "/api/events") return send(res, 200, await readEvents());

    const store = path.startsWith("/api/") ? path.slice(5) : "";
    if (STORES.has(store)) {
      if (req.method === "GET") return send(res, 200, await readList(store));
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
        const count = await upsert(store, item);
        console.log(`saved ${store}.json (${count})`);
        return send(res, 200, { ok: true, count });
      }
    }

    if (req.method === "GET" && path.startsWith("/files/")) {
      const file = resolve(ROOT, path.slice("/files/".length));
      // realpath 防止符号链接指到项目外。
      if (!existsSync(file) || !inside(realpathSync(ROOT), realpathSync(file)) || !statSync(file).isFile())
        return send(res, 404, { error: "not found" });
      return send(res, 200, await readFile(file), TYPES[extname(file).toLowerCase()] || "application/octet-stream");
    }
    send(res, 404, { error: "not found" });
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
server.listen(port, "127.0.0.1", () => {
  console.log(`xiaobai 工作台: http://127.0.0.1:${port}/`);
  console.log(`数据目录: ${relative(ROOT, BOARD) || "."}`);
});
