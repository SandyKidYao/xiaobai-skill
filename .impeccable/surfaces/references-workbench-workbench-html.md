---
version: 1
slug: "references-workbench-workbench-html"
primary_target: "references/workbench/workbench.html"
related_targets: []
---

# Surface: xiaobai console (home + task pages)

> **Revised 2026-11-16.** After two days of real use the developer found the three-column console heavier, not lighter. The layout below is superseded: every page is now one column, a gate page does one thing (要你定的 → 帮你判断 → 原文 → 进展, sticky submit bar), and the gate has one submit button plus 改完先给我看 when there is feedback. Rail, side column, tabs, pipeline track, and the send-back button are gone. Palette, type, and panel components are unchanged. DESIGN.md is current; this contract and `.impeccable/design.json` are kept as history.

Mode: Operate. One template serves the project home `/`, task pages `/t/<kind>/<slug>/`, and the legacy single board.

Audience and job: a developer supervising AI coding agents. Two scenes: kept open beside a dark IDE during big features and glanced at; opened from a chat link, handled, closed. Job: see what waits on them and why, review must-read changes first, decide (approve / approve with notes / send back), annotate, check plan progress, look back at a task's history.

Theme (developer request): a theme setting with at least dark and light; offer 跟随系统 / 暗色 / 亮色, default 跟随系统, remembered per browser.

Constraints: single self-contained HTML, inline CSS/JS, system fonts only, no network beyond the local server; existing data formats unchanged; content renders as passive text. Confirmed additions: persistent task rail, new-gate reminders (tab title count, opt-in desktop notification), per-task timeline. Not in scope: keyboard command layer, page actions waking the agent.

## Direction contract

THESIS: A persistent graphite working surface whose three columns never move; switching task or tab changes contents, not layout, and state is told by syntax colour before words, so "what waits on me" reads at a glance. It refuses the one-column stacked report and the card-grid dashboard.

OWN-WORLD: Graphite ground #0D1117, panels #151A22, elevated #1B212B, 1px seams #262C36, text #E6EDF3, muted #8B949E. Syntax accents carry state only: keyword blue #79C0FF current/selected/primary, string green #56D364 passed/added, amber #E3B341 waiting on you, red #F47067 send back/removed/errors (must-read ranges in a diff get an amber gutter, never red), purple #C678DD figures. Hairline seams, one elevation step, no decorative shadow. System sans; mono for code, paths, figures, times. Small letter-spaced uppercase labels. Destructive action dashed, isolated by empty space. Light theme keeps the same grammar on a cool paper ground: ground #F5F7FA, panels #FFFFFF, elevated #EEF1F5, seams #D8DEE4, text #1F2328, muted #59636E, accents deepened for contrast (blue #0969DA, green #1A7F37, amber #9A6700, red #CF222E, purple #8250DF).

STORY: The developer sees amber where they are needed, opens that task, reads one line saying what this round needs, reads the must-read hunks with their reasons, decides at the fixed gate bar, and leaves; or keeps the tab open and watches cells change.

FIRST VIEWPORT: Left rail 272px: project and connection, overview link with waiting count, task list with fixed furniture (title, level and stage, six-segment stage meter, one status line). Centre: header with title, mono meta, six-stage pipeline track; the focus line; tab strip with pending counters; active panel; gate bar pinned at the bottom with send-back set apart. Right rail 320px: plan steps with live status, then events. Home swaps the centre for waiting gates, deferred reviews, system changes, record; its right rail shows latest events across tasks.

FORM: challenger world digital-design-canon-dark-first-developer-console, chosen by the developer over the assigned direction (my list #5); seed:5c1e04d34fc452d9. Signature move: the six-stage pipeline track repeated at fixed positions (rail meter, header track) with state colour only, plus hairline-seamed persistent panel tiling.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
