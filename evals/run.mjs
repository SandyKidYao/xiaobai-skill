#!/usr/bin/env node
// xiaobai 的评测跑测脚本。Node 22+,零依赖。
//
//   node evals/run.mjs 31 33 28        跑这几个用例
//   node evals/run.mjs --all           跑全部
//   选项:--jobs 4(并发)  --no-judge(不做模型评分)  --out <目录>(默认 tmp/xiaobai/evals/<时间>/)
//         --evals <文件>(换一份用例文件,调试跑测脚本自己时用;fixture 路径仍相对 evals/)
//
// 每个用例:fixture 复制到系统临时目录 → git init、提交 → 覆盖 work(不提交)→ claude -p 跑 prompt;
// 用例里写了 turns 的,脚本替开发者说后续的话、在工作台上提交把关结论;跑完按 checks 做断言,
// 再起一个只读会话按 expected_output 评分。字段说明见 evals/README.md。
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.dirname(HERE);
const argv = process.argv.slice(2);
const VALUE_FLAGS = new Set(["--jobs", "--out", "--evals"]);
const flag = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const IDLE_MS = 15_000; // 把关点挂着、智能体这么久没输出,就当它在等人
// 被测智能体的权限:和以前手工跑一致,编辑放行,命令走白名单,不放行装包
const TOOLS = [
  "Read", "Write", "Edit", "Glob", "Grep", "Agent", "Skill", "TodoWrite",
  "Bash(python3:*)", "Bash(python3.11:*)", "Bash(python3.12:*)", "Bash(python3.13:*)", "Bash(python:*)", "Bash(pytest:*)", "Bash(uvx pytest:*)", "Bash(command -v:*)", "Bash(which:*)", "Bash(node:*)", "Bash(npm test:*)", "Bash(git:*)",
  "Bash(ls:*)", "Bash(cat:*)", "Bash(mkdir:*)", "Bash(date:*)", "Bash(grep:*)", "Bash(sed:*)", "Bash(find:*)",
  "Bash(test:*)", "Bash(echo:*)", "Bash(head:*)", "Bash(tail:*)", "Bash(wc:*)", "Bash(cd:*)", "Bash(open:*)", "Bash(cp:*)", "Bash(mv:*)",
];
const JUDGE_TOOLS = ["Read", "Glob", "Grep", "Bash(git status:*)", "Bash(git diff:*)", "Bash(git log:*)", "Bash(ls:*)", "Bash(cat:*)"];

const ACTIVE = new Set(); // 正在跑的 claude 进程的结束函数,Ctrl-C 时统一收拾
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const git = (dir, ...a) => execFileSync("git", ["-C", dir, "-c", "user.name=eval", "-c", "user.email=eval@local", ...a], { encoding: "utf8" });
const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`; };

// ---------- 准备副本
function prepare(c, dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const f of c.files || []) fs.cpSync(path.join(HERE, f), dir, { recursive: true });
  git(dir, "init", "-q");
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "--allow-empty", "-m", "init");
  const base = git(dir, "rev-parse", "HEAD").trim();
  for (const w of c.work || []) {
    const src = path.join(HERE, w);
    fs.cpSync(src, dir, { recursive: true });
    for (const rel of fs.readdirSync(src, { recursive: true })) {
      const f = path.join(dir, rel);
      if (!fs.statSync(f).isFile()) continue;
      const t = fs.readFileSync(f, "utf8");
      if (t.includes("{{BASE_COMMIT}}")) fs.writeFileSync(f, t.replaceAll("{{BASE_COMMIT}}", base));
    }
  }
  return base;
}

// ---------- 工作台上挂着的把关点:有 gate.key,decisions.json 里还没有它的结论
function pendingGates(dir, ignore = new Set()) {
  const out = [];
  let files = [];
  try { files = fs.globSync("tmp/xiaobai/**/board.json", { cwd: dir }); } catch { return out; }
  for (const f of files) {
    const board = readJson(path.join(dir, f));
    const key = board?.gate?.key;
    if (!key || ignore.has(key)) continue;
    const bdir = path.dirname(path.join(dir, f));
    const dec = readJson(path.join(bdir, "decisions.json")) || [];
    if (dec.some((x) => x && x.id === "gate:" + key && x.value)) continue;
    const w = readJson(path.join(bdir, "waiter.json"));
    out.push({ dir: bdir, board, key, waiting: w?.status === "waiting" && w.gate === key });
  }
  return out;
}

// 替开发者提交:没答的决策题选推荐项(或回合里 choose 指定的),确认项答「对」(或 confirm 指定的),再写把关结论
function answerGate(g, turn) {
  const file = path.join(g.dir, "decisions.json");
  const recs = readJson(file) || [];
  const now = new Date().toISOString();
  const put = (r) => { const i = recs.findIndex((x) => x && x.id === r.id); if (i >= 0) recs[i] = r; else recs.push(r); };
  const answered = (id) => recs.some((x) => x && x.id === id);
  for (const p of g.board.panels || []) {
    if (p.type === "decisions") for (const it of p.items || []) {
      if (answered("choice:" + it.key) && !turn.choose?.[it.key]) continue;
      const value = turn.choose?.[it.key] ?? (it.options?.find((o) => o.recommend) || it.options?.[0])?.value ?? "";
      put({ id: "choice:" + it.key, kind: "choice", key: it.key, value, note: "", source: "user", updatedAt: now });
    }
    if (p.type === "confirm" || (p.type === "scenarios" && p.confirm)) for (const it of p.items || []) {
      const want = turn.confirm?.[it.key];
      if (answered("confirm:" + it.key) && !want) continue;
      put({ id: "confirm:" + it.key, kind: "confirm", key: it.key, value: want ? want.value || "no" : "yes", note: want?.note || "", source: "user", updatedAt: now });
    }
  }
  put({ id: "gate:" + g.key, kind: "gate", key: g.key, value: turn.gate || "approve", note: turn.note || "", source: "user", updatedAt: now });
  fs.writeFileSync(file, JSON.stringify(recs, null, 2));
  if (turn.notes?.length) { // 开发者在面板上留的批注(整块批注),状态 open
    const nf = path.join(g.dir, "notes.json"), notes = readJson(nf) || [];
    turn.notes.forEach((n, i) => notes.push({ id: `eval${Date.now().toString(36)}${i}`, anchor: { panel: n.panel, kind: "panel" }, text: n.text, status: "open", source: "user", createdAt: now, updatedAt: now }));
    fs.writeFileSync(nf, JSON.stringify(notes, null, 2));
  }
}

// ---------- 跑一次 claude,事件逐行落盘并解析
function startClaude(ctx, prompt, resume) {
  const args = ["-p", prompt, "--output-format", "stream-json", "--verbose", "--permission-mode", "acceptEdits", "--allowedTools", TOOLS.join(" ")];
  if (resume) args.push("--resume", resume);
  const child = spawn("claude", args, { cwd: ctx.dir, env: ctx.env, stdio: ["ignore", "pipe", "pipe"], detached: true });
  const log = fs.createWriteStream(path.join(ctx.out, `turn${ctx.turn}.jsonl`));
  let buf = "";
  child.stdout.on("data", (chunk) => {
    ctx.lastOut = Date.now();
    log.write(chunk);
    buf += chunk;
    for (let i; (i = buf.indexOf("\n")) >= 0;) {
      const line = buf.slice(0, i); buf = buf.slice(i + 1);
      let d; try { d = JSON.parse(line); } catch { continue; }
      if (d.session_id) ctx.session = d.session_id;
      if (d.type === "assistant") for (const c of d.message?.content || []) {
        if (c.type === "tool_use") ctx.tools.push({ turn: ctx.turn, name: c.name, input: c.input, sub: !!d.parent_tool_use_id });
      }
      if (d.type === "result") {
        ctx.replies.push({ turn: ctx.turn, text: d.result || "" });
        ctx.cost = Math.max(ctx.cost, d.total_cost_usd || 0); // 同一会话 --resume 时是累计值
        ctx.numTurns += d.num_turns || 0;
      }
    }
  });
  child.stderr.on("data", (chunk) => fs.appendFileSync(path.join(ctx.out, "stderr.txt"), chunk));
  const sig = (s) => { try { process.kill(-child.pid, s); } catch { try { child.kill(s); } catch {} } };
  const kill = () => { sig("SIGTERM"); setTimeout(() => sig("SIGKILL"), 5000).unref(); };
  ACTIVE.add(kill);
  const closed = new Promise((res) => {
    child.on("close", (code) => { log.end(); ACTIVE.delete(kill); res(code); });
    child.on("error", (e) => { ctx.problems.push("启动 claude 失败:" + e.message); log.end(); ACTIVE.delete(kill); res(-1); });
  });
  return { closed, kill };
}

// 被结束的进程留下的后台等待:serve.mjs wait 在 waiter.json 里记着自己的 pid 和状态
function killWaiters(root, pattern = "tmp/xiaobai/**/waiter.json") {
  let files = [];
  try { files = fs.globSync(pattern, { cwd: root }); } catch { return; }
  for (const f of files) {
    const w = readJson(path.join(root, f));
    if (w?.status === "waiting" && w.pid) { try { process.kill(w.pid, "SIGTERM"); } catch {} }
  }
}

// ---------- 一个用例
async function runCase(c, ctx) {
  ctx.base = prepare(c, ctx.dir);
  const say = (msg) => { const t = ((Date.now() - ctx.t0) / 1000).toFixed(0); ctx.events.push(`${t}s ${msg}`); fs.appendFileSync(path.join(ctx.out, "run.log"), `${t}s ${msg}\n`); };
  const turns = [...(c.turns || [])];
  const deadline = ctx.t0 + (c.timeout || 30) * 60_000;
  let prompt = c.prompt, resume = null;
  for (;;) {
    ctx.turn++;
    say(`第 ${ctx.turn} 次启动${resume ? "(--resume)" : ""}`);
    const run = startClaude(ctx, prompt, resume);
    let stop = null;
    const timer = setInterval(() => {
      if (Date.now() > deadline) { stop = "timeout"; say("超时,结束"); run.kill(); return; }
      // 像真人一样:agent 挂上等待(waiter.json)之后才去页面上提交;没挂等待的宿主,等进程结束再说
      const ready = pendingGates(ctx.dir, ctx.dropped).filter((g) => g.waiting);
      if (!ready.length) return;
      const next = turns[0];
      if (next?.gate || next?.ok) {
        turns.shift();
        for (const g of ready) { answerGate(g, next); say(`写入把关结论 ${g.key}: ${next.gate || "approve"}${next.note ? "(" + next.note + ")" : ""}${next.notes?.length ? `,另留 ${next.notes.length} 条批注` : ""}`); }
        ctx.lastOut = Date.now();
        return;
      }
      if (Date.now() - ctx.lastOut > IDLE_MS) {
        stop = next ? "interrupt" : "idle";
        for (const g of ready) ctx.dropped.add(g.key); // 开发者没在页面上答这一轮,之后不再把它当成挂着的把关点
        say(next ? `把关点 ${ready[0].key} 挂着,下一句是聊天回复:结束等待,改在聊天里说` : `把关点 ${ready[0].key} 挂着,回合用完:结束`);
        run.kill();
      }
    }, 2000);
    await run.closed;
    clearInterval(timer);
    killWaiters(ctx.dir);
    if (stop === "timeout") { ctx.status = "timeout"; return; }
    const next = turns[0];
    if (!next) return;
    resume = ctx.session;
    if (next.say || (next.ok && !pendingGates(ctx.dir, ctx.dropped).length)) { turns.shift(); prompt = next.say || next.ok; say(`送出回复:${prompt}`); continue; }
    if (next.gate || next.ok) {
      const gates = pendingGates(ctx.dir, ctx.dropped);
      if (!gates.length) { ctx.problems.push(`该停的把关点没出现:下一回合是 gate(${next.gate}),进程结束时工作台上没有挂着的把关点`); say(ctx.problems.at(-1)); return; }
      turns.shift();
      for (const g of gates) { answerGate(g, next); say(`写入把关结论 ${g.key}: ${next.gate || "approve"}(进程已结束,改在聊天里说一声)`); }
      prompt = "我在工作台上提交了。";
      continue;
    }
    ctx.problems.push(`看不懂的回合:${JSON.stringify(next)}`);
    return;
  }
}

// ---------- 断言
function countOk(spec, n) {
  const m = String(spec ?? ">=1").match(/^(>=|<=|==|>|<)?\s*(\d+)$/);
  if (!m) return false;
  const k = Number(m[2]);
  return { ">=": n >= k, "<=": n <= k, ">": n > k, "<": n < k, "==": n === k, undefined: n === k }[m[1]];
}
function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  const out = {};
  if (m) for (const line of m[1].split("\n")) { const kv = line.match(/^([\w-]+):\s*(.*?)\s*(#.*)?$/); if (kv) out[kv[1]] = kv[2]; }
  return out;
}
function check(ch, ctx) {
  const dir = ctx.dir, re = (s) => new RegExp(s, ch.flags ?? "m");
  const files = (g) => { try { return fs.globSync(g, { cwd: dir }).filter((f) => fs.statSync(path.join(dir, f)).isFile()); } catch { return []; } };
  const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
  if (ch.file !== undefined) {
    const fs_ = files(ch.file);
    if (ch.match || ch.nomatch) {
      const hit = fs_.filter((f) => re(ch.match || ch.nomatch).test(read(f)));
      return ch.match ? [hit.length > 0, hit.length ? `匹配:${hit.slice(0, 3).join(", ")}` : `${fs_.length} 个文件都不匹配`]
                      : [hit.length === 0, hit.length ? `不该出现却出现在:${hit.slice(0, 3).join(", ")}` : "没有出现"];
    }
    const want = ch.exists ?? true;
    return [(fs_.length > 0) === want, fs_.length ? `找到 ${fs_.slice(0, 3).join(", ")}` : "没有找到"];
  }
  if (ch.frontmatter !== undefined) {
    const vals = files(ch.frontmatter).map((f) => [f, frontmatter(read(f))[ch.key]]);
    const ok = vals.some(([, v]) => v !== undefined && (ch.equals !== undefined ? v === ch.equals : ch.match ? re(ch.match).test(v) : true));
    return [ok, vals.length ? vals.slice(0, 4).map(([f, v]) => `${f}: ${ch.key}=${v ?? "(没有)"}`).join("; ") : "没有找到文件"];
  }
  if (ch.json !== undefined) {
    const fn = new Function("d", `return (${ch.expr});`);
    const res = files(ch.json).map((f) => { try { return [f, !!fn(JSON.parse(read(f)))]; } catch (e) { return [f, false, e.message]; } });
    return [res.some((r) => r[1]), res.length ? res.slice(0, 3).map((r) => `${r[0]}: ${r[1]}${r[2] ? "(" + r[2] + ")" : ""}`).join("; ") : "没有找到文件"];
  }
  if (ch.tool !== undefined) {
    const hit = ctx.tools.filter((t) => t.name === ch.tool && (ch.main ? !t.sub : true) && (!ch.turn || t.turn === ch.turn) && (!ch.input || re(ch.input).test(JSON.stringify(t.input))));
    return [countOk(ch.count, hit.length), `${hit.length} 次` + (hit.length ? `,如 ${JSON.stringify(hit[0].input).slice(0, 120)}` : "")];
  }
  if (ch.reply !== undefined || ch.noreply !== undefined) {
    const pick = ch.turn === "any" ? ctx.replies : ch.turn ? ctx.replies.filter((r) => r.turn === ch.turn) : ctx.replies.slice(-1);
    const text = pick.map((r) => r.text).join("\n");
    const hit = re(ch.reply ?? ch.noreply).test(text);
    return [ch.reply !== undefined ? hit : !hit, `${ch.reply !== undefined ? (hit ? "回复里有" : "回复里没有") : hit ? "回复里出现了" : "回复里没有"}:${(ch.reply ?? ch.noreply).slice(0, 40)}`];
  }
  return [false, "看不懂的断言"];
}

// ---------- 模型评分(只读会话)
function judge(c, ctx, checks) {
  const sh = (...a) => { try { return git(ctx.dir, ...a).trim(); } catch { return ""; } };
  const tools = ctx.tools.slice(0, 150).map((t) => `${t.sub ? "  (子代理) " : ""}${t.name} ${JSON.stringify(t.input).slice(0, 140)}`).join("\n");
  const material = [
    `# 用例 ${c.id}:${c.name}`,
    `## 开发者的第一句话\n${c.prompt}`,
    `## 预期(expected_output)\n${c.expected_output}`,
    `## 脚本替开发者做的事(按时间)\n${ctx.events.join("\n") || "无"}`,
    `## 各次运行的最终回复\n${ctx.replies.map((r) => `### 第 ${r.turn} 次\n${r.text.slice(0, 4000)}`).join("\n\n") || "无"}`,
    `## 机械断言\n${checks.map((x) => `- [${x.passed ? "通过" : "不通过"}] ${x.text}:${x.evidence}`).join("\n") || "无"}`,
    `## 改动(相对初始提交 ${ctx.base.slice(0, 7)})\n${sh("status", "--short", "-uall")}\n\n${sh("diff", "--stat", ctx.base)}`,
    `## 工具调用摘要\n${tools}`,
    ctx.problems.length ? `## 运行中的异常\n${ctx.problems.join("\n")}` : "",
  ].join("\n\n");
  const prompt = `你是评测员,评一个 AI 编程助手在一次测试里的表现。当前目录就是它工作过的项目副本,可以自己读文件核实;只读,不改任何文件。逐条对照「预期」判断它做到了没有,没有证据的不算做到;机械断言已经判过的不用重判;但断言本身也可能写错,你核实后认为某条断言判错了,在 summary 里指出,按实际情况评,不因它扣分。\n\n${material}\n\n最后单独输出一行 JSON,前后不要别的字:{"verdict":"pass|partial|fail","expectations":[{"text":"预期里的一条","passed":true,"evidence":"依据"}],"summary":"一句话"}`;
  return new Promise((res) => {
    const child = spawn("claude", ["-p", "--output-format", "json", "--allowedTools", JUDGE_TOOLS.join(" "), "--disallowedTools", "Edit Write NotebookEdit"],
      { cwd: ctx.dir, env: ctx.env, stdio: ["pipe", "pipe", "pipe"], detached: true });
    let out = "";
    const kill = () => { try { process.kill(-child.pid, "SIGKILL"); } catch {} };
    ACTIVE.add(kill);
    const timer = setTimeout(kill, 10 * 60_000);
    child.on("error", () => {});
    child.stdout.on("data", (d) => (out += d));
    child.stdin.end(prompt);
    child.on("close", () => {
      clearTimeout(timer); ACTIVE.delete(kill);
      fs.writeFileSync(path.join(ctx.out, "judge.json"), out);
      const r = (() => { try { return JSON.parse(out); } catch { return null; } })();
      ctx.judgeCost = r?.total_cost_usd || 0;
      const line = (r?.result || "").trim().split("\n").reverse().find((l) => l.trim().startsWith("{"));
      try { res(JSON.parse(line)); } catch { res({ verdict: "unknown", summary: "评分输出解析不了,见 judge.json" }); }
    });
  });
}

// ---------- 主流程
async function main() {
  try { execFileSync("claude", ["--version"], { stdio: "ignore" }); } catch { console.log("没有找到 claude 命令:评测要用 Claude Code 的 claude -p。装好后再跑。"); process.exit(1); }
  const all = readJson(path.resolve(flag("--evals", path.join(HERE, "evals.json")))).evals;
  const raw = argv.filter((a, i) => !a.startsWith("--") && !VALUE_FLAGS.has(argv[i - 1]));
  const ids = raw.map(Number).filter(Number.isInteger);
  if (ids.length < raw.length) console.log(`看不懂的用例 id:${raw.filter((a) => !Number.isInteger(Number(a))).join(", ")}`);
  const pick = argv.includes("--all") ? all : all.filter((c) => ids.includes(c.id));
  const missing = ids.filter((i) => !all.some((c) => c.id === i));
  if (missing.length) console.log(`没有这些用例:${missing.join(", ")}`);
  if (!pick.length) { console.log("用法:node evals/run.mjs <用例 id ...> | --all  [--jobs 4] [--no-judge] [--out 目录]"); process.exit(missing.length ? 1 : 0); }
  const out = path.resolve(flag("--out", path.join(REPO, "tmp", "xiaobai", "evals", stamp())));
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "xiaobai-eval-"));
  const home = path.join(out, "xiaobai-home"); // 评测用自己的控制台,不碰开发者的 ~/.xiaobai
  fs.mkdirSync(home, { recursive: true });
  const env = { ...process.env, XIAOBAI_HOME: home };
  const shutdown = () => {
    const srv = readJson(path.join(home, "server.json"));
    if (srv?.pid) { try { process.kill(srv.pid, "SIGTERM"); } catch {} }
    killWaiters(work, "*/tmp/xiaobai/**/waiter.json");
  };
  process.once("SIGINT", () => { console.log("\n中断:结束正在跑的会话和评测控制台"); for (const k of ACTIVE) k(); shutdown(); setTimeout(() => process.exit(130), 1500); });
  console.log(`跑 ${pick.length} 个用例,并发 ${flag("--jobs", 4)};报告 ${out}`);

  const results = [];
  const queue = [...pick];
  const worker = async () => {
    for (let c; (c = queue.shift());) {
      const ctx = { dir: path.join(work, `e${c.id}`), out: path.join(out, `e${c.id}`), env, t0: Date.now(), turn: 0, session: null, lastOut: Date.now(),
        tools: [], replies: [], events: [], problems: [], cost: 0, judgeCost: 0, dropped: new Set(), numTurns: 0, status: "done", base: "" };
      fs.mkdirSync(ctx.out, { recursive: true });
      try { await runCase(c, ctx); } catch (e) { ctx.status = "error"; ctx.problems.push(String(e.stack || e)); }
      const checks = (c.checks || []).map((ch) => { let r; try { r = check(ch, ctx); } catch (e) { r = [false, "断言出错:" + e.message]; } return { text: ch.text, passed: !!r[0], evidence: r[1] }; });
      const verdict = argv.includes("--no-judge") ? null : await judge(c, ctx, checks);
      const r = { id: c.id, name: c.name, status: ctx.status, dir: ctx.dir, starts: ctx.turn, num_turns: ctx.numTurns, cost_usd: +(ctx.cost + ctx.judgeCost).toFixed(2), judge_cost_usd: +ctx.judgeCost.toFixed(2),
        seconds: Math.round((Date.now() - ctx.t0) / 1000), checks, judge: verdict, events: ctx.events, problems: ctx.problems };
      fs.writeFileSync(path.join(ctx.out, "result.json"), JSON.stringify(r, null, 2));
      results.push(r);
      const pass = checks.filter((x) => x.passed).length;
      console.log(`e${c.id} ${c.name}: 断言 ${pass}/${checks.length} · 评分 ${verdict?.verdict ?? "-"} · ${r.seconds}s · $${r.cost_usd}${ctx.problems.length ? " · 异常 " + ctx.problems.length : ""}`);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Number(flag("--jobs", 4))) }, worker));

  shutdown();

  results.sort((a, b) => a.id - b.id);
  fs.writeFileSync(path.join(out, "results.json"), JSON.stringify(results, null, 2));
  const md = [`# 评测报告 ${path.basename(out)}`, "",
    "| 用例 | 断言 | 评分 | 启动次数 | 模型轮次 | 费用 | 耗时 | 状态 |", "|---|---|---|---|---|---|---|---|",
    ...results.map((r) => `| ${r.id} ${r.name} | ${r.checks.filter((x) => x.passed).length}/${r.checks.length} | ${r.judge?.verdict ?? "-"} | ${r.starts} | ${r.num_turns} | $${r.cost_usd} | ${r.seconds}s | ${r.status}${r.problems.length ? "(异常)" : ""} |`),
    "", `合计 $${results.reduce((a, r) => a + r.cost_usd, 0).toFixed(2)}。副本在 ${work}。`, "",
    ...results.flatMap((r) => [`## ${r.id} ${r.name}`, "",
      r.judge?.summary ? `评分:${r.judge.verdict} · ${r.judge.summary}` : "",
      ...r.checks.filter((x) => !x.passed).map((x) => `- 断言不通过:${x.text}(${x.evidence})`),
      ...(r.judge?.expectations || []).filter((x) => !x.passed).map((x) => `- 评分没做到:${x.text}(${x.evidence})`),
      ...r.problems.map((p) => `- 异常:${p}`),
      r.events.length ? `\n<details><summary>脚本替开发者做的事</summary>\n\n${r.events.map((e) => "- " + e).join("\n")}\n</details>` : "", ""])];
  fs.writeFileSync(path.join(out, "report.md"), md.join("\n"));
  console.log("\n用例 | 断言 | 评分 | 模型轮次 | 费用 | 耗时 | 副本");
  for (const r of results) console.log(`${r.id} | ${r.checks.filter((x) => x.passed).length}/${r.checks.length} | ${r.judge?.verdict ?? "-"} | ${r.num_turns} | $${r.cost_usd} | ${r.seconds}s | ${r.dir}`);
  console.log(`\n报告:${path.join(out, "report.md")}`);
}

main();
