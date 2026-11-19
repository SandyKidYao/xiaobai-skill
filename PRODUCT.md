# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers who build real software together with AI coding agents (Claude Code and similar). AI now writes code and documents faster than a person can read them, so the developer is the bottleneck. They use xiaobai to understand what the agent produced, decide quickly, and keep control of their system.

The console is where they do that work during development. Two confirmed usage scenes:

- During a large feature, the console stays open in a browser tab next to the IDE and gets glanced at: which tasks are running, which are waiting on me, for what.
- Otherwise it is opened only when the agent posts a link in chat: land on the thing to handle, handle it, leave.

## Product Purpose

xiaobai is a skill (an instruction set loaded by the agent) with two goals: lower the cognitive load of understanding AI output, and standardize the agent's development pipeline so it delivers stably without step-by-step human guidance. The pipeline runs intent → spec → plan → build → verify → handoff, with three autonomy levels per task (逐段 stepwise, 里程碑 milestone, 交付 delivery-only); one-way doors and new patterns always stop for the developer, and "done" always carries checkable evidence.

The console is the main interaction surface between developer and agent during development; chat is for notifications and quick questions. Success: the developer makes the right call fast, knows where every task stands without asking, and never loses track of what changed in the system.

## Positioning

Not a chat UI, not a CI dashboard, not a hosted code-review service. The agent writes only data (JSON, markdown, diff files) into the project's `tmp/xiaobai/`; one fixed template renders it; the developer's choices and annotations are written back to files the agent reads on its next turn. Everything stays local. The page triages for the human: what must be read and why, what can be skipped and the evidence for skipping it.

## Operating Context

- A zero-dependency Node 18 server, one per machine (revised 2026-11-19: the developer runs several agents across projects and worktrees in parallel). Agents run `serve.mjs open` to register their project and make sure the server is up; the registry lives in `~/.xiaobai/`. Global home at `/` (every project's tasks, one row each), project home at `/p/<id>/`, task pages at `/p/<id>/t/<kind>/<slug>/`. Bound to 127.0.0.1.
- Data the agent writes: `board.json` (panels and the current gate), `events.jsonl` (progress, with optional `step`), process artifacts `intent.md` / `spec.md` / `plan.md` / `verify.md` whose frontmatter carries `status`, `review`, `level`, and unified diff files.
- Data the page writes: `decisions.json` (choices, confirmations, gate verdicts, home-page review marks) and `notes.json` (annotations anchored to doc blocks, image regions, diff lines, panels).
- After the developer submits a gate, a waiting agent resumes on its own (revised 2026-11-19): Claude Code runs `serve.mjs wait` as a background task that wakes it on exit; Codex uses a Stop hook triggered by an `xiaobai:wait <dir>` marker. Otherwise the developer says "好了" in chat. The page shows which case applies, from `waiter.json`.
- UI copy is Chinese (the developer's language). Content mixes Chinese prose with code, file paths, and English identifiers.

## Capabilities and Constraints

- Task-page panels: decisions, confirm, doc, images, plan, diff (must/skim triage, line and file annotations), progress, sandboxed html, text, and the understanding views (map, compare, flow, scenarios). The gate has one submit button; when the developer left feedback it adds one question, 改完先给我看 (stored as approve / approve-with-notes / reject).
- Global home: a session table like `tmux ls` (picked from three options on 2026-11-19): one row per task across all projects, waiting first, then blocked, then running; filter chips; whether an agent is waiting. Project list folded below.
- Project home: gates waiting on the developer, running tasks, then folded rows for system changes since the last visit, deferred reviews grouped by task, and other tasks.
- Layout (revised 2026-11-16 after two days of trial use): one column per page, a gate page does one thing. No task sidebar, side column, tabs, or pipeline track; home answers only "is anything waiting on me". Kept: new-gate reminders (pending count in the tab title, optional desktop notification) and a per-task timeline in the footer.
- Not in scope: keyboard command layer; the page itself waking an agent (only an agent's own waiter can), registering projects from the page.
- One self-contained HTML file with inline CSS and JS. No external fonts, CDN, images, or network requests; system font stacks only. The same template serves home and task pages, and the legacy single-board mode `serve.mjs <dir>` keeps working.
- Content (diffs, markdown, agent output) renders as passive text; nothing in it executes.
- The page polls every few seconds and must show a clear state when the server is gone.

## Brand Commitments

- The name stays 小白 (xiaobai).
- Voice: plain and short, conclusion first, in the developer's language, no hype, no exclamation.

## Evidence on Hand

- Real task artifacts in this repository's `tmp/xiaobai/` (feature-loop tasks `reposition-p1` through `reposition-p4-console`, `console-redesign`) and the eval fixtures under `evals/fixtures/`.
- No user counts, testimonials, or metrics exist; none may be invented.

## Product Principles

1. Attention is the scarce resource: put what needs a human first, say why, and let the rest be skipped with evidence.
2. The agent proposes, the developer decides: every decision shows the recommendation and its cost.
3. Files are the truth: the page reflects artifact state and writes back plainly; no hidden state.
4. Status without asking: where each task stands is visible without opening it.
5. A dependable daily tool: familiar affordances over novelty.
