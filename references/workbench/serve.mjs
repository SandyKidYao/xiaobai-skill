#!/usr/bin/env node
// xiaobai 工作台:零依赖,Node 18+。在项目根目录下运行:
//
//   node <skill>/references/workbench/serve.mjs open                 登记当前项目,确保整台机器唯一的控制台在跑,打印地址
//   node <skill>/references/workbench/serve.mjs wait <工作台目录>     等这个工作台这一轮的把关结论,拿到就打印摘要并退出
//   node <skill>/references/workbench/serve.mjs install-codex-hook   把 Codex 的 Stop hook 合并进 ~/.codex/hooks.json(先备份)
//   node <skill>/references/workbench/serve.mjs <工作台目录>         只开一个孤立的工作台
//
// 内部用:serve-global(open 拉起的全局服务器)、codex-stop-hook(Codex 在回合结束时调用)。
//
// 一个工作台目录里放 board.json(AI 写),notes.json / decisions.json(双方写),events.jsonl(AI 追加),
// waiter.json(wait 写:有没有 Agent 在等这一轮的结论)。
//
// 全局控制台的路由:
//   GET  /                         全局首页(所有登记项目的任务,一行一个)
//   GET  /api/projects             各项目扫描 tmp/xiaobai/ 得到的任务
//   GET  /api/hello                服务器版本与 pid,open 用来辨认和替换旧版本
//   /p/<项目 id>/                  项目首页;其下 api/console、api/notes|decisions(首页自己的存储 tmp/xiaobai/console/)
//   /p/<项目 id>/t/<kind>/<slug>/  某个任务的工作台。kind 是 feature-loop 或 workbench
//   /t/<kind>/<slug>/              旧地址,只有一个项目有这个任务时重定向过去
// 一个工作台的路由(任务页和单工作台模式相同):
//   GET  ./                        页面模板(本文件旁的 workbench.html)
//   GET  api/board | api/events | api/waiter
//   GET|POST api/notes | api/decisions   POST 按 id 合并一条;带 "deleted": true 则删除
//   GET  files/<相对项目根目录的路径>     只读那个项目里的文件(md、diff、截图、自由块 HTML)
//
// 只监听 127.0.0.1;校验 Host 头防 DNS 重绑定;写接口要求 application/json,跨站页面无法直接提交。
// 项目只能由 open 写进 ~/.xiaobai/projects.json 登记,网页没有登记接口。服务器本身不执行任何外部命令。
import { createServer } from "node:http";
import { readFile, writeFile, rename, mkdir, readdir, stat } from "node:fs/promises";
import {
  existsSync, statSync, realpathSync, readFileSync, writeFileSync, renameSync, mkdirSync,
  openSync, closeSync, unlinkSync, copyFileSync,
} from "node:fs";
import { dirname, join, resolve, relative, extname, isAbsolute, sep, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { homedir } from "node:os";

const SELF = fileURLToPath(import.meta.url);
const HERE = dirname(SELF);
const TEMPLATE = join(HERE, "workbench.html");
// 版本 = 本文件内容的哈希。模板每次请求都重新读,改模板不用重启。
const VERSION = createHash("sha1").update(readFileSync(SELF)).digest("hex").slice(0, 12);
const XB_HOME = process.env.XIAOBAI_HOME ? resolve(process.env.XIAOBAI_HOME) : join(homedir(), ".xiaobai");
const GLOBAL_PORT = 8777; // 和旧的单项目控制台(8780 起)错开
const STORES = new Set(["notes", "decisions"]);
const MAX_BODY = 1_000_000;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".diff": "text/plain; charset=utf-8", ".patch": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml",
};
const VERDICT = { approve: "确认,继续", "approve-with-notes": "有意见,改完直接继续", reject: "有意见,改完先给我看" };

// ---------- 命令行 ----------
const argv = process.argv.slice(2);
const VALUE_FLAGS = new Set(["--port", "--timeout", "--host"]);
const flag = (name, def) => { const i = argv.indexOf(name); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : def; };
const positional = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && VALUE_FLAGS.has(argv[i - 1])));
const USAGE = [
  "用法(在项目根目录下运行):",
  "  node serve.mjs open                  登记当前项目,确保全局控制台在跑,打印地址",
  "  node serve.mjs wait <工作台目录>     等这一轮的把关结论 [--timeout 秒,默认 28800]",
  "  node serve.mjs install-codex-hook    安装 Codex 的 Stop hook(先备份 ~/.codex/hooks.json)",
  "  node serve.mjs <工作台目录>          只开一个工作台 [--port 8780]",
].join("\n");

function inside(root, p) {
  const rel = relative(root, p);
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel));
}
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const nowIso = () => new Date().toISOString();
function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; }
}

// ---------- 文件读写 ----------
function readJsonSync(file) {
  try { return JSON.parse(readFileSync(file, "utf8")); } catch { return null; }
}
async function readJson(file) {
  try { return JSON.parse(await readFile(file, "utf8")); } catch { return null; }
}
// 写临时文件再改名,进程中途崩溃也不会留下半个文件。
function writeJsonSync(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  const temp = join(dirname(file), `.${basename(file)}-${process.pid}-${Date.now()}.tmp`);
  writeFileSync(temp, JSON.stringify(data, null, 2) + "\n", "utf8");
  renameSync(temp, file);
}
async function readList(dir, name) {
  const data = await readJson(join(dir, name + ".json"));
  return Array.isArray(data) ? data : [];
}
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

// ---------- 等把关结论 ----------
// waiter.json:status 为 waiting 且进程还活着,才算有 Agent 在等;等到了写 done,其余结束方式各写原因。
async function waiterState(dir) {
  const w = await readJson(join(dir, "waiter.json"));
  if (!w || typeof w !== "object" || Array.isArray(w)) return null;
  if (w.status === "waiting" && !pidAlive(w.pid)) return { ...w, status: "gone" };
  return w;
}

function gateSummary(dir, board, d) {
  const g = board.gate || {};
  const decisions = readJsonSync(join(dir, "decisions.json")) || [];
  const notes = readJsonSync(join(dir, "notes.json")) || [];
  const prevAt = Math.max(0, ...decisions.filter((x) => x && x.kind === "gate" && x.key !== g.key).map((x) => Date.parse(x.updatedAt) || 0));
  // 只数这一页上要作答的题,前几轮的答案不算
  const asked = new Set((board.panels || []).filter((p) => p && (p.type === "decisions" || p.type === "confirm" || (p.type === "scenarios" && p.confirm)))
    .flatMap((p) => (Array.isArray(p.items) ? p.items : []).map((it) => it && it.key)));
  const answers = decisions.filter((x) => x && (x.kind === "choice" || x.kind === "confirm") && x.value && asked.has(x.key)).length;
  const wrong = decisions.filter((x) => x && x.kind === "confirm" && x.value === "no" && (Date.parse(x.updatedAt) || 0) > prevAt).length;
  const open = Array.isArray(notes) ? notes.filter((n) => n && n.source !== "ai" && n.status !== "resolved").length : 0;
  const where = relative(process.cwd(), dir) || dir;
  return [
    `开发者已在工作台提交「${g.label || g.key}」(${g.key}):${d.value}(${VERDICT[d.value] || "见 decisions.json"})。`,
    `答案 ${answers} 项 · 「不对」${wrong} 条 · 未处理的开发者批注 ${open} 条 · 总体意见:${d.note ? d.note : "无"}`,
    `接着做:读 ${where}/decisions.json 和 notes.json,按工作台 README「读反馈」处理。`,
  ].join("\n");
}

// 返回 { code, text, already }。code:0 拿到结论,2 没有把关点,3 超时,4 把关点换了,5 父进程没了。
async function waitGate(dir, { host = "", timeout = 8 * 3600 * 1000 } = {}) {
  const boardFile = join(dir, "board.json");
  const board = readJsonSync(boardFile);
  const key = board && board.gate && board.gate.key;
  if (!key) return { code: 2, text: `${boardFile} 里没有 gate,没有可等的把关结论。` };
  const found = () => (readJsonSync(join(dir, "decisions.json")) || []).find((x) => x && x.id === "gate:" + key && x.value);
  const pre = found();
  if (pre) return { code: 0, text: gateSummary(dir, board, pre), already: true };

  const wfile = join(dir, "waiter.json");
  const me = { status: "waiting", pid: process.pid, gate: key, host, since: nowIso() };
  writeJsonSync(wfile, me);
  // 只改自己写的那份;另一个 wait 接手了就不动
  const finish = (status, extra = {}) => {
    const cur = readJsonSync(wfile);
    if (cur && cur.pid === process.pid) writeJsonSync(wfile, { ...me, status, at: nowIso(), ...extra });
  };
  const stop = () => { finish("stopped"); process.exit(130); };
  for (const sig of ["SIGTERM", "SIGINT", "SIGHUP"]) process.once(sig, stop);

  const start = Date.now(), ppid = process.ppid;
  for (;;) {
    await sleep(1000);
    const d = found();
    if (d) {
      finish("done", { verdict: d.value });
      return { code: 0, text: gateSummary(dir, readJsonSync(boardFile) || board, d) };
    }
    const nb = readJsonSync(boardFile); // AI 正在改写时可能读到半个文件,读不到就下一秒再看
    if (nb && (nb.gate && nb.gate.key) !== key) {
      finish("replaced");
      return { code: 4, text: `board.json 的把关点已经从 ${key} 换成 ${(nb.gate && nb.gate.key) || "(无)"},不再等旧的。` };
    }
    if (Date.now() - start > timeout) {
      finish("timeout");
      return { code: 3, text: `等了 ${Math.round(timeout / 1000)} 秒,开发者还没提交 ${key}。结束回合,等开发者回聊天。` };
    }
    if (process.ppid !== ppid) {
      finish("orphaned");
      return { code: 5, text: "启动 wait 的会话已经不在了,停止等待。" };
    }
  }
}

async function cmdWait() {
  const dirArg = positional[1];
  if (!dirArg) { console.error(USAGE); process.exit(2); }
  const dir = resolve(dirArg);
  const host = flag("--host", process.env.CLAUDECODE ? "claude-code" : process.env.CODEX_HOME || process.env.CODEX_SANDBOX ? "codex" : "");
  const r = await waitGate(dir, { host, timeout: Number(flag("--timeout", 8 * 3600)) * 1000 });
  console.log(r.text);
  process.exit(r.code);
}

// Codex 回合结束时调用。Agent 最后一条消息里有 `xiaobai:wait <工作台目录>` 才等;
// 等到结论就让 Codex 把摘要当作新一轮输入接着做,其余情况立即放行,不影响平时使用。
async function cmdCodexHook() {
  let input = {};
  try {
    const chunks = [];
    for await (const c of process.stdin) chunks.push(c);
    input = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {}
  const msg = String(input.last_assistant_message || "").replace(/`/g, " ");
  const m = msg.match(/xiaobai:wait\s+(\S+)/);
  if (!m) process.exit(0);
  // 中文回复常在标记后紧跟句号或右括号,去掉目录名末尾的标点
  const dir = resolve(String(input.cwd || process.cwd()), m[1].replace(/[。，、；：！？,.;:!?)）\]】」』"'”’>]+$/u, ""));
  const r = await waitGate(dir, { host: "codex", timeout: Number(flag("--timeout", 86000)) * 1000 });
  // 已经有结论:这一轮由 hook 续上的回合又停在同一个标记上,放行,免得来回循环
  if (r.code === 0 && !(r.already && input.stop_hook_active)) {
    process.stdout.write(JSON.stringify({ decision: "block", reason: r.text }) + "\n");
  }
  process.exit(0);
}

function cmdInstallCodexHook() {
  const codexHome = process.env.CODEX_HOME ? resolve(process.env.CODEX_HOME) : join(homedir(), ".codex");
  const file = join(codexHome, "hooks.json");
  let data = { hooks: {} };
  if (existsSync(file)) {
    data = readJsonSync(file);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      console.error(`${file} 不是合法的 JSON 对象,没有改动。修好后再运行一次。`);
      process.exit(1);
    }
  }
  if (!data.hooks || typeof data.hooks !== "object" || Array.isArray(data.hooks)) data.hooks = {};
  const command = `"${process.execPath}" "${SELF}" codex-stop-hook`;
  const timeout = 86400;
  if (!Array.isArray(data.hooks.Stop)) data.hooks.Stop = [];
  let state = "";
  for (const group of data.hooks.Stop) {
    for (const h of (group && Array.isArray(group.hooks) ? group.hooks : [])) {
      if (typeof h.command !== "string" || !h.command.includes("codex-stop-hook") || !h.command.includes("serve.mjs")) continue;
      if (h.command === command && h.timeout === timeout) state = state || "same";
      else { h.command = command; h.timeout = timeout; state = "updated"; }
    }
  }
  if (state === "same") { console.log(`${file} 里已经有这条 hook,没有改动。`); return; }
  if (!state) data.hooks.Stop.push({ hooks: [{ type: "command", command, timeout }] });
  let backup = "";
  if (existsSync(file)) {
    backup = `${file}.bak-${nowIso().replace(/[:.]/g, "-")}`;
    copyFileSync(file, backup);
  }
  writeJsonSync(file, data);
  console.log(`${state === "updated" ? "更新" : "加入"}了 Stop hook:${file}`);
  if (backup) console.log(`原文件备份在:${backup}`);
  console.log("下一步:在 Codex 里运行 /hooks,审阅并信任这条 hook(Codex 只运行信任过的 hook)。");
}

// ---------- 项目 ----------
function projectCtx(root) {
  const xb = join(root, "tmp", "xiaobai");
  const id = (basename(root).replace(/[^\w.-]+/g, "-").replace(/^[.-]+/, "") || "p") + "-" + createHash("sha1").update(root).digest("hex").slice(0, 6);
  // worktree 显示成「主项目/worktree 名」,如 Leo/.claude/worktrees/computer-tools → Leo/computer-tools
  const wt = root.match(/([^/\\]+)[/\\](?:\.[^/\\]+[/\\])?worktrees[/\\]([^/\\]+)$/);
  return { root, xb, console: join(xb, "console"), id, label: wt ? wt[1] + "/" + wt[2] : basename(root) };
}
function registered() {
  const list = readJsonSync(join(XB_HOME, "projects.json"));
  return Array.isArray(list) ? list.filter((p) => p && typeof p.root === "string") : [];
}
// 目录已经删掉(比如删了 worktree)的项目不显示,登记留着
function projects() {
  return registered().filter((p) => { try { return statSync(p.root).isDirectory(); } catch { return false; } }).map((p) => projectCtx(p.root));
}
// 几个 Agent 同时 open 时,读-改-写要串行,否则后写的会覆盖先写的登记。
async function register(root) {
  const lock = join(XB_HOME, "projects.lock");
  for (let i = 0; ; i++) {
    try { closeSync(openSync(lock, "wx")); break; } catch {}
    // 持锁的进程崩了会留下锁文件;超过 5 秒的锁当作没人持有
    try { if (Date.now() - statSync(lock).mtimeMs > 5000) unlinkSync(lock); } catch {}
    if (i > 100) break; // 等了约 5 秒仍拿不到,照写,最坏只是丢一次登记,下次 open 会补上
    await sleep(50);
  }
  try {
    const list = registered();
    if (list.some((p) => p.root === root)) return false;
    list.push({ root, addedAt: nowIso() });
    writeJsonSync(join(XB_HOME, "projects.json"), list);
    return true;
  } finally {
    try { unlinkSync(lock); } catch {}
  }
}

// ---------- 扫描一个项目的产物 ----------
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
function boardDir(P, kind, slug) {
  if (!/^[\w-][\w.-]*$/.test(slug)) return null; // 不允许 . 和 .. 这类名字
  let dir = null;
  if (kind === "feature-loop" && existsSync(join(P.xb, "feature-loop", slug))) dir = join(P.xb, "feature-loop", slug, "board");
  if (kind === "workbench" && existsSync(join(P.xb, "workbench", slug, "board.json"))) dir = join(P.xb, "workbench", slug);
  return dir && inside(P.xb, dir) ? dir : null;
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
    waiter: await waiterState(dir),
  };
}

async function scanProject(P) {
  const tasks = [];
  for (const slug of await subdirs(join(P.xb, "feature-loop"))) {
    const dir = join(P.xb, "feature-loop", slug);
    const t = { kind: "feature-loop", slug, title: "", level: "", artifacts: [], patterns: [], deviations: [], updatedAt: 0, acceptedAt: "", board: null };
    for (const name of ARTIFACTS) {
      const file = join(dir, name + ".md");
      if (!existsSync(file)) continue;
      const text = await readFile(file, "utf8");
      const { meta, body } = frontmatter(text);
      const mtime = (await stat(file)).mtimeMs;
      t.updatedAt = Math.max(t.updatedAt, mtime);
      t.artifacts.push({ name, path: relative(P.root, file).split(sep).join("/"), status: meta.status || "", review: meta.review || "", mtime: new Date(mtime).toISOString() });
      if (name === "intent") { t.title = titleOf(body); t.level = meta.level || ""; }
      if (name === "plan") { t.patterns = sectionItems(body, "新模式与单向门"); t.deviations = sectionItems(body, "偏离附记"); }
      // 验收时间取 verify.md:它不参与事后审阅,AI 同步其他产物的 frontmatter 不会改动它
      if (name === "verify") t.acceptedAt = new Date(mtime).toISOString();
    }
    t.board = await gateState(join(dir, "board"));
    if (t.board) {
      // 进展和工作台的时间也算:实现时产物不动,events.jsonl 和 board.json 在动
      for (const f of ["events.jsonl", "board.json"]) {
        try { t.updatedAt = Math.max(t.updatedAt, (await stat(join(dir, "board", f))).mtimeMs); } catch {}
      }
    }
    if (!t.title && t.board) t.title = t.board.title;
    t.accepted = t.artifacts.length > 0 && t.artifacts.every((a) => a.status === "accepted");
    tasks.push(t);
  }
  for (const slug of await subdirs(join(P.xb, "workbench"))) {
    const dir = join(P.xb, "workbench", slug);
    const board = await gateState(dir);
    if (!board) continue;
    let mtime = (await stat(join(dir, "board.json"))).mtimeMs;
    try { mtime = Math.max(mtime, (await stat(join(dir, "events.jsonl"))).mtimeMs); } catch {}
    tasks.push({ kind: "workbench", slug, title: board.title, level: "", artifacts: [], patterns: [], deviations: [], updatedAt: mtime, acceptedAt: "", board, accepted: false });
  }
  tasks.sort((a, b) => b.updatedAt - a.updatedAt);
  for (const t of tasks) t.updatedAt = new Date(t.updatedAt).toISOString();
  return { root: P.label, id: P.id, tasks };
}

async function scanAll() {
  const out = [], list = projects(), home = homedir();
  // 两个项目同名(如两个 shop 目录)时带上上一级目录名,免得在首页分不清
  const dup = (P) => list.filter((x) => x.label === P.label).length > 1;
  for (const P of list) {
    const s = await scanProject(P);
    out.push({ id: P.id, name: dup(P) ? basename(dirname(P.root)) + "/" + P.label : P.label,
      path: P.root.startsWith(home + sep) ? "~" + P.root.slice(home.length) : P.root, tasks: s.tasks });
  }
  return { projects: out };
}

// ---------- HTTP ----------
function send(res, status, body, type = "application/json; charset=utf-8") {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === "string" ? body : JSON.stringify(body));
  res.writeHead(status, { "Content-Type": type, "Content-Length": buf.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(buf);
}
function redirect(res, to) {
  res.writeHead(302, { Location: to, "Cache-Control": "no-store" });
  res.end();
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

// 一个工作台(或项目首页)的 api 与 files 路由;rest 是去掉前缀后的路径。
async function serveBoard(req, res, P, dir, rest, { home = false } = {}) {
  if (req.method === "GET" && rest === "/") return send(res, 200, await readFile(TEMPLATE), TYPES[".html"]);
  if (home && req.method === "GET" && rest === "/api/console") return send(res, 200, await scanProject(P));
  if (!home && req.method === "GET" && rest === "/api/board") {
    const file = join(dir, "board.json");
    return existsSync(file) ? send(res, 200, await readFile(file)) : send(res, 404, { error: "board.json not found" });
  }
  if (!home && req.method === "GET" && rest === "/api/events") return send(res, 200, await readEvents(dir));
  if (!home && req.method === "GET" && rest === "/api/waiter") return send(res, 200, (await waiterState(dir)) || {});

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
      console.log(`saved ${join(dir, store + ".json")} (${count})`);
      return send(res, 200, { ok: true, count });
    }
  }

  if (req.method === "GET" && rest.startsWith("/files/")) {
    const file = resolve(P.root, rest.slice("/files/".length));
    // realpath 防止符号链接指到项目外。
    if (!existsSync(file) || !inside(realpathSync(P.root), realpathSync(file)) || !statSync(file).isFile())
      return send(res, 404, { error: "not found" });
    return send(res, 200, await readFile(file), TYPES[extname(file).toLowerCase()] || "application/octet-stream");
  }
  send(res, 404, { error: "not found" });
}

const TASK = /^\/t\/([\w-]+)\/([^/]+)(\/.*)?$/;

async function serveProject(req, res, P, path, prefix) {
  const m = path.match(TASK);
  if (m) {
    const dir = boardDir(P, m[1], m[2]);
    if (!dir) return send(res, 404, { error: "unknown task" });
    // 任务页的请求都用相对路径,所以地址必须以 / 结尾。
    if (!m[3]) return redirect(res, `${prefix}/t/${m[1]}/${encodeURIComponent(m[2])}/`);
    return await serveBoard(req, res, P, dir, m[3]);
  }
  return await serveBoard(req, res, P, P.console, path, { home: true });
}

let listenPort = 0;
async function serveGlobal(req, res, path) {
  if (req.method === "GET" && path === "/api/hello") return send(res, 200, { app: "xiaobai", version: VERSION, pid: process.pid, port: listenPort, script: SELF });
  if (req.method === "GET" && path === "/") return send(res, 200, await readFile(TEMPLATE), TYPES[".html"]);
  if (req.method === "GET" && path === "/api/projects") return send(res, 200, await scanAll());
  let m = path.match(/^\/p\/([^/]+)(\/.*)?$/);
  if (m) {
    const P = projects().find((p) => p.id === m[1]);
    if (!P) return send(res, 404, { error: "unknown project" });
    if (!m[2]) return redirect(res, `/p/${encodeURIComponent(P.id)}/`);
    return await serveProject(req, res, P, m[2], `/p/${encodeURIComponent(P.id)}`);
  }
  // 旧地址 /t/<kind>/<slug>/:只有一个项目有这个任务时才知道该去哪
  m = path.match(TASK);
  if (m && req.method === "GET") {
    const hits = projects().filter((P) => boardDir(P, m[1], m[2]));
    if (hits.length === 1) return redirect(res, `/p/${encodeURIComponent(hits[0].id)}/t/${m[1]}/${encodeURIComponent(m[2])}/${(m[3] || "/").slice(1)}`);
    return send(res, 404, { error: hits.length ? "several projects have this task; open it from /" : "unknown task" });
  }
  send(res, 404, { error: "not found" });
}

function makeServer(handle) {
  return createServer(async (req, res) => {
    try {
      const host = (req.headers.host || "").replace(/:\d+$/, "");
      if (host !== "127.0.0.1" && host !== "localhost") return send(res, 403, { error: "bad host" });
      const url = new URL(req.url, "http://127.0.0.1");
      await handle(req, res, decodeURIComponent(url.pathname));
    } catch (err) {
      send(res, 500, { error: String(err.message || err) });
    }
  });
}

// 端口被占就顺延,最多试 20 个。
function listen(server, first) {
  return new Promise((ok, fail) => {
    let port = first;
    server.on("error", (err) => {
      if (err.code === "EADDRINUSE" && port - first < 20) server.listen(++port, "127.0.0.1");
      else fail(err);
    });
    server.once("listening", () => ok(server.address().port));
    server.listen(port, "127.0.0.1");
  });
}

// ---------- 全局控制台 ----------
async function hello() {
  const info = readJsonSync(join(XB_HOME, "server.json"));
  if (!info || !info.port) return null;
  try {
    const r = await fetch(`http://127.0.0.1:${info.port}/api/hello`, { signal: AbortSignal.timeout(1500) });
    const j = r.ok ? await r.json() : null;
    // 端口上可能是别的东西,或者是另一个 XIAOBAI_HOME 的服务器(如评测时起的):pid 要和 server.json 对得上
    return j && j.app === "xiaobai" && j.pid === info.pid ? j : null;
  } catch {
    return null;
  }
}

// server.lock 保证同一时刻只有一个全局服务器。持有者死了,或者 pid 还在但早就不应答了(pid 被别的进程复用),就接手。
async function takeLock(file) {
  const mine = () => (readJsonSync(file) || {}).pid === process.pid;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const fd = openSync(file, "wx");
      writeFileSync(fd, JSON.stringify({ pid: process.pid, at: Date.now() }));
      closeSync(fd);
      // 几个进程同时接手一个过期锁时,可能一个刚建好就被另一个删掉重建;等一下再看锁里是不是自己
      await sleep(200);
      return mine();
    } catch {
      const old = readJsonSync(file);
      const stale = !old || !pidAlive(old.pid) || (Date.now() - (old.at || 0) > 10000 && (await hello()) === null);
      if (!stale) return false;
      try { unlinkSync(file); } catch {}
    }
  }
  return false;
}

async function runGlobal() {
  mkdirSync(XB_HOME, { recursive: true });
  const lock = join(XB_HOME, "server.lock");
  if (!(await takeLock(lock))) { console.log("另一个全局控制台正在运行或启动,本进程退出。"); process.exit(0); }
  const release = () => {
    try { if ((readJsonSync(lock) || {}).pid === process.pid) unlinkSync(lock); } catch {}
    process.exit(0);
  };
  for (const sig of ["SIGTERM", "SIGINT", "SIGHUP"]) process.on(sig, release);
  listenPort = await listen(makeServer(serveGlobal), Number(flag("--port", GLOBAL_PORT)));
  if ((readJsonSync(lock) || {}).pid !== process.pid) { console.log("锁被另一个全局控制台拿走了,本进程退出。"); process.exit(0); }
  writeJsonSync(join(XB_HOME, "server.json"), { port: listenPort, pid: process.pid, version: VERSION, startedAt: nowIso() });
  console.log(`${nowIso()} xiaobai 全局控制台 ${VERSION}: http://127.0.0.1:${listenPort}/`);
}

async function cmdOpen() {
  const root = realpathSync(process.cwd());
  const P = projectCtx(root);
  mkdirSync(XB_HOME, { recursive: true });
  const added = await register(root);
  let h = await hello();
  // 同一份 skill 更新过:停掉旧版本再起新的,已打开的页面会自动重连。
  // 机器上装了不止一份 xiaobai(比如 Claude Code 和 Codex 各一份)时,别的那份起的服务器直接用,不互相替换。
  if (h && h.version !== VERSION && (!h.script || h.script === SELF)) {
    try { process.kill(h.pid, "SIGTERM"); } catch {}
    for (let i = 0; i < 30 && pidAlive(h.pid); i++) await sleep(100);
    h = null;
  }
  if (!h) {
    const log = openSync(join(XB_HOME, "server.log"), "a");
    const extra = argv.includes("--port") ? ["--port", flag("--port")] : [];
    // detached:脱离当前会话(效果同 nohup … &),会话结束服务器照常运行
    spawn(process.execPath, [SELF, "serve-global", ...extra], { detached: true, stdio: ["ignore", log, log], cwd: XB_HOME, env: process.env }).unref();
    closeSync(log);
    for (let i = 0; i < 50 && !h; i++) { await sleep(100); h = await hello(); }
  }
  if (!h) {
    console.error(`全局控制台没有起来,看 ${join(XB_HOME, "server.log")}`);
    process.exit(1);
  }
  const base = `http://127.0.0.1:${h.port}`;
  if (h.script && h.script !== SELF) console.log(`(控制台由另一份 xiaobai 提供:${h.script})`);
  console.log(`xiaobai 控制台: ${base}/`);
  console.log(`本项目${added ? "(刚登记)" : ""}: ${base}/p/${encodeURIComponent(P.id)}/`);
  console.log(`任务页: ${base}/p/${encodeURIComponent(P.id)}/t/<feature-loop|workbench>/<slug>/`);
}

async function runSingle(boardArg) {
  const ROOT = process.cwd();
  const BOARD = resolve(ROOT, boardArg);
  if (!inside(ROOT, BOARD)) {
    console.error(`工作台目录必须在当前目录 ${ROOT} 之内`);
    process.exit(2);
  }
  await mkdir(BOARD, { recursive: true });
  const P = projectCtx(ROOT);
  const port = await listen(makeServer((req, res, path) => serveBoard(req, res, P, BOARD, path)), Number(flag("--port", 8780)));
  console.log(`xiaobai 工作台: http://127.0.0.1:${port}/`);
  console.log(`数据目录: ${relative(ROOT, BOARD) || "."}`);
}

// ---------- 入口 ----------
const cmd = positional[0];
if (argv.includes("--project")) {
  console.error("单项目控制台(--project)已经去掉,改成整台机器一个控制台:在项目根目录运行\n  node " + SELF + " open");
  process.exit(2);
} else if (cmd === "open") await cmdOpen();
else if (cmd === "wait") await cmdWait();
else if (cmd === "codex-stop-hook") await cmdCodexHook();
else if (cmd === "install-codex-hook") cmdInstallCodexHook();
else if (cmd === "serve-global") await runGlobal();
else if (cmd) await runSingle(cmd);
else { console.error(USAGE); process.exit(2); }
