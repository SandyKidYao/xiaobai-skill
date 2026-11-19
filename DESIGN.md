---
name: xiaobai console
description: A graphite, single-column developer console where each gate page does one thing and syntax colour tells state before words do.
colors:
  ground: "#0D1117"
  panel: "#151A22"
  raised: "#1B212B"
  seam: "#262C36"
  seam-strong: "#343B47"
  text: "#E6EDF3"
  text-secondary: "#C9D1D9"
  muted: "#8B949E"
  keyword-blue: "#79C0FF"
  string-green: "#56D364"
  gate-amber: "#E3B341"
  sendback-red: "#F47067"
  figure-purple: "#C678DD"
  primary-fill: "#1F6FEB"
  on-primary: "#FFFFFF"
  blue-tint: "rgba(121,192,255,.12)"
  green-tint: "rgba(86,211,100,.12)"
  amber-tint: "rgba(227,179,65,.13)"
  red-tint: "rgba(244,112,103,.13)"
  diff-add: "rgba(86,211,100,.10)"
  diff-del: "rgba(244,112,103,.11)"
  scrim: "rgba(1,4,9,.45)"
  mask-black: "#000"
  ground-light: "#F5F7FA"
  panel-light: "#FFFFFF"
  raised-light: "#EEF1F5"
  seam-light: "#D8DEE4"
  seam-strong-light: "#C2CAD3"
  text-light: "#1F2328"
  text-secondary-light: "#32383F"
  muted-light: "#59636E"
  keyword-blue-light: "#0969DA"
  string-green-light: "#1A7F37"
  gate-amber-light: "#9A6700"
  sendback-red-light: "#CF222E"
  figure-purple-light: "#8250DF"
  primary-fill-light: "#0969DA"
  blue-tint-light: "rgba(9,105,218,.08)"
  green-tint-light: "rgba(26,127,55,.09)"
  amber-tint-light: "rgba(191,135,0,.12)"
  red-tint-light: "rgba(207,34,46,.08)"
  diff-add-light: "#E6FFEC"
  diff-del-light: "#FFEBE9"
typography:
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.6
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  reading:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.75
  reading-h2:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.4
  reading-h3:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.4
  small:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI, sans-serif"
    fontSize: "11.5px"
    fontWeight: 600
    letterSpacing: "0.08em"
  mono-meta:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, Liberation Mono, monospace"
    fontSize: "12px"
    fontWeight: 400
  code:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, Liberation Mono, monospace"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  tick: "3px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  pill: "10px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "18px"
  gutter: "28px"
  gutter-compact: "16px"
components:
  button:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "32px"
  button-primary:
    backgroundColor: "{colors.primary-fill}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "32px"
  button-sm:
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "26px"
  count-waiting:
    backgroundColor: "{colors.amber-tint}"
    textColor: "{colors.gate-amber}"
    rounded: "{rounded.pill}"
    padding: "1px 8px"
  chip-must:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.sendback-red}"
    rounded: "{rounded.sm}"
    padding: "1px 8px"
  chip-skim:
    backgroundColor: "transparent"
    textColor: "{colors.string-green}"
    rounded: "{rounded.sm}"
    padding: "1px 8px"
  sheet:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.lg}"
  input:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "32px"
---

# Design System: xiaobai console

## Overview

**Creative North Star: "The Graphite Switchboard"**

A graphite working surface that sits beside a dark IDE and reads like one. Every page is one column read top to bottom, and a gate page does one thing: answer a few items, submit. The order never changes: what you must decide, what helps you judge (first view open, the rest folded to one line with a summary), the originals (folded), progress, then a sticky submit bar. Nothing competes for attention beside it: no task rail, no side column, no tab strip, no pipeline track. (Revised 2026-11-16 after trial use: the earlier three-column layout added load instead of removing it.)

State is told by syntax colour before words. The palette is borrowed from a code editor's highlighting, and each hue has one job: amber means a gate is waiting on the developer, red means wrong (marked 不对), removed, or failed, green means passed or added, blue means current, selected, or primary, purple marks figures and AI-authored notes. Everything else is graphite neutrals. The result is dense, quiet, and scannable: "what waits on me" is the amber on the screen.

The system is one self-contained HTML file with inline CSS. It uses system font stacks only (no hosted or embedded fonts, no network), Chinese UI copy, and runs in dark and light themes that share one grammar. The light theme is a cool paper ground with the same accents deepened for contrast. It rejects the card-grid dashboard and the multi-pane control room.

**Key Characteristics:**
- One 820px column: 要你定的 → 帮你判断 → 原文 → 进展, then a sticky submit bar.
- Colour carries state only; neutrals carry everything else.
- One elevation step (panel to raised), no decorative shadows.
- Mono for code, paths, figures, times, and counts; system sans for everything people read.
- Folded rows carry a one-line summary on the right, so the developer knows what is inside without opening it.
- Dark and light themes swap token values only; every component reads tokens.

## Colors

Graphite neutrals with five syntax accents, each bound to one meaning; the light theme maps every token to a cool-paper equivalent (the `-light` keys).

### Primary
- **Keyword Blue** (`keyword-blue`): selected option, focus rings, links, the developer's own notes and annotation boxes. Blue means "you are here" or "this is chosen".
- **Commit Blue** (`primary-fill`): the filled background of the single submit button (确认,继续 / 提交意见) on the gate bar and the checked notification toggle. A deeper blue than Keyword Blue so white text holds contrast; in light it collapses to the same value as Keyword Blue.

### Secondary
- **Gate Amber** (`gate-amber`): a gate waiting on the developer. Waiting counts, the left edge of waiting rows on the home page, the "还差 N 项" link on the submit bar, the stale-submission notice, and the must-read line-number gutter inside diffs.
- **Send-back Red** (`sendback-red`): 「不对」 counts on the submit bar, removed lines, errors, blocked steps, the disconnected indicator, and the file-level 必看 triage chip.
- **String Green** (`string-green`): passed, done, added lines, the connected dot, plan progress fill, and the 可略 triage chip.

### Tertiary
- **Figure Purple** (`figure-purple`): figures (step counts like `6 / 6`, mono section counts on the home page) and AI-authored notes, replies, and annotation boxes. It marks "the machine said this" and "this is a number".

### Neutral
- **Graphite Ground** (`ground`): page background, inputs, code blocks, decision options; the lowest layer.
- **Panel Graphite** (`panel`): sheets, decision cards, file cards, home rows.
- **Raised Graphite** (`raised`): the one elevation step: hover rows, notes, table headers, hunk headers, counters.
- **Seam** (`seam`): every 1px divider and default container border.
- **Strong Seam** (`seam-strong`): interactive borders (buttons, inputs, segmented controls), progress bar tracks, scrollbar thumbs.
- **Text / Secondary Text / Muted** (`text`, `text-secondary`, `muted`): primary copy, summaries and event bodies, then labels, meta, line numbers, and fold summaries.
- **Tints** (`*-tint`, `diff-add`, `diff-del`): 8-13% washes of the accent for backgrounds of waiting, selected, failed, and diff rows. Text on a tint is the full accent or `text`.

### Named Rules
**The One Meaning Rule.** Each accent has exactly one meaning: amber = waiting on the developer, red = wrong / removed / error, green = passed / added, blue = current / selection / primary, purple = figures and AI notes. A hue is never used for decoration or emphasis outside its meaning.

**The Amber Gutter Rule.** Must-read ranges inside a diff are marked by an amber line-number gutter, never by red. Red inside a diff means removed, and nothing else; the red 必看 chip sits on the file header and the summary, not over the code.

**The Same Grammar Rule.** The light theme changes token values only. Never add a component rule that exists in one theme and not the other.

## Typography

**Body Font:** system sans stack (-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI)
**Label/Mono Font:** system mono stack (ui-monospace, SF Mono, Menlo, Consolas, Liberation Mono)

**Character:** A working tool's pairing: the platform's own sans for Chinese prose and controls, the platform's mono for anything a developer would copy or compare. Tabular numerals are on page-wide.

### Hierarchy
- **Headline** (600, 20px, 1.4, -0.01em): the task title, or on home "N 件事等你". One per page.
- **Title** (600, 13.5-14.5px): fold row titles, decision questions, home row titles.
- **Body** (400, 14px, 1.6): controls, rows, events, notes (13px for dense lists).
- **Reading** (400, 15px, 1.75, max 72ch): rendered markdown documents (intent, spec, plan, verify), with h2 18px, h3 16px, h4 15px. Summaries are 15px/1.75 inside the 820px column.
- **Small** (12-12.5px): meta lines, status lines, captions, hints.
- **Label** (600, 11.5-12px, 0.08em tracking, muted): section names (要你定的, 帮你判断, 原文, 进展, 等你, 正在做). No uppercase transform; the copy is Chinese.
- **Mono meta / Code** (12px meta; 12.5px/1.6 code): times, paths, step keys, counts, the brand, diff bodies, `pre` blocks; inline `code` at 0.88em on a raised chip.

### Named Rules
**The Copyable Is Mono Rule.** Code, file paths, step keys, times, figures, and counts are mono; prose, labels, and controls are sans. A Chinese sentence is never set in mono except where it is diff content.

**The System Stack Rule.** Only system font stacks. No hosted, embedded, or downloaded fonts, ever: the file must render offline.

## Layout

One centred column, max 820px, 28px side padding (16px below 700px). Top to bottom on a task page: top bar (← 全部任务 with a waiting count, connection state), header (title, one meta line "把关点 · 档位", summary), then sections, each with a small muted label:

1. **要你定的 · N**: answerable panels expanded, "还差 N 项" on the right.
2. **帮你判断**: views, diff, images, free blocks as fold rows; the first is open.
3. **原文**: doc panels, all folded.
4. **进展**: plan and events. At the top under the header while the task is running; folded at the very end while it waits at a gate.

Then the sticky submit bar and a footer row of quiet links (时间线, 复制结果, theme, notifications). Project home uses the same column: headline "N 件事等你", 等你 rows, 正在做 rows, then three folded quiet rows (system changes, deferred reviews, other tasks).

The global home `/` (added 2026-11-19, option C of three) keeps the headline, then a row of filter chips (全部 / 进行中 / 等你 / 受阻, 26px pills, Keyword Blue when pressed) and one bordered session table like `tmux ls`: a status dot (amber waiting, red blocked, blue running, seam-grey done), project name in mono, task title over a one-line status, the agent column, and the update time in mono on the right. Below 700px the project and agent columns drop and the project name moves into the status line. The project list sits in a quiet fold under the table.

Spacing rhythm: 32px between sections, 10-14px inside rows and cards, 6-12px between siblings. Fold rows are separated by seams, not gaps.

### Named Rules
**The One Job Rule.** A gate page asks for one thing. What needs an answer is open at the top; everything else is folded with a one-line summary. Never add a second column, a tab strip, or a status repeated in two places.

## Elevation & Depth

Flat, tonal layering. Depth is three tones (ground, panel, raised) separated by 1px seams; a surface is lifted by moving one step up the tone scale, not by shadow. 

### Shadow Vocabulary
- **Focus halo** (`box-shadow: 0 0 0 3px var(--blue-bg)`): text inputs on focus, paired with a blue border.

### Named Rules
**The One Step Rule.** There is one elevation step (panel to raised). No decorative shadows; the only shadow is the focus halo.

## Shapes

Small, tight corners on a rectilinear grid: 3px for annotation tags, 4px for chips, inline code, and doc blocks, 6px for buttons, inputs, and notes, 8px for containers (sheets, file cards, decision cards, home rows, the timeline). Counters are 10px pills; the connection dot and radio marks are circles. Borders are 1px solid seams everywhere; waiting home rows add a 3px amber left edge.

## Components

### Buttons
Quiet, compact, bordered; one primary button per page.
- **Shape:** gently squared (6px), 32px tall, 14px side padding, 13px/500 text, optional 16px stroke icon with 6px gap.
- **Default:** raised fill, strong-seam border; hover brightens the border to muted.
- **Primary:** Commit Blue fill, white text; hover raises brightness 10%. One per page: the submit button (or 去处理 on home rows).
- **Small:** 26px tall, 10px padding, 12px text, for row actions.
- **Selected (on):** blue border on blue tint; `ok` and `bad` variants swap to green or red.
- **Disabled:** 42% opacity, not-allowed cursor.
- **Link:** muted 12.5px text with icon, turns to text colour on hover.

### Chips and Counters
- **Triage chips:** 12px/600, 4px radius, 1px border. 必看 is red text on red tint; 可略 is green text with a half-strength green border; untriaged is muted.
- **Counters:** mono 11-11.5px/600 pills on raised. Waiting counters switch to amber on amber tint; failing to red on red tint; passing to bare green.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** panel on the ground; inner options sit on ground, inner notes on raised.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1px seam; rows inside are separated by seam rules.
- **Internal Padding:** 14-16px for cards, 10-14px for rows.

### Inputs / Fields
- **Style:** ground fill, 1px strong-seam border, 6px radius, 32px tall for single-line, 13.5px textarea with 8px 10px padding.
- **Focus:** border turns Keyword Blue plus a 3px blue-tint halo; caret is blue.
- **Segmented control (theme 跟随系统 / 暗色 / 亮色, confirm 是 / 否):** strong-seam outline, internal dividers, pressed segment on raised with text colour; confirm segments fill green or red when chosen.
- **Toggle:** 28x16 track on strong seam, Commit Blue when checked.
- **Checkbox (改完先给我看):** native checkbox with Commit Blue accent, 13px label.

### Navigation
- **Top bar:** on task pages "← <项目名>" in Keyword Blue with an amber count when other tasks in the project wait, then "所有项目" with an amber count for other projects; on project home "← 所有项目" then the project name in mono; brand in mono on the global home and standalone boards; connection dot and label on the right (red when off).
- **Agent marker:** a 7px dot and 12px label. Proof Green filled dot with a soft ring for 在等 (提交即继续); hollow muted dot for 没在等 (要回聊天). The same pair appears as one line under the submit bar.
- **Fold rows:** chevron, 600 title, muted one-line summary right-aligned (7 处, 5/6 通过, 2 处值得看 · 28 个文件). Hover turns the title blue. Quiet folds on home use muted 13.5px text and no title weight.

### Gate Bar (signature)
Sticky at the bottom of the column on ground with a top seam. One question only. Left: status ("5 项都答了 · 没有意见", amber "还差 N 项没答" that scrolls to the first unanswered item, or red "N 条「不对」" with note counts) and a 总体意见 link. Right: the single primary button, "确认,继续" or "提交意见"; with feedback present a 改完先给我看 checkbox sits before it (checked by default when anything is marked 不对). Below: green "已提交:…" or an amber notice when answers changed after submitting.

### Diff File Card (signature)
An 8px panel card with a mono header (path, green/red line counts, triage chip, file annotation link), an optional raised "why" list of line ranges and reasons, then a 5-column mono grid (old line, new line, sign, code, annotate). Added rows on the add tint, removed on the del tint; must-read lines get an amber gutter; annotated lines get a blue line number; hunk headers on raised.

### Understanding Views (gate-first panels)
Four read-first panels that sit before raw documents and diffs on every gate. They use only existing tokens; the agent writes data, the template draws.
- **Change map** (`map`): dashed strong-seam area boxes, each holding 6px raised module cards. Added cards take a green border and green tint, changed blue, removed red with the name struck through, related (untouched but affected) stay plain raised. A mono change tag sits top-right; dependency chains read as mono `a → b → c` under a label; the legend shows only the kinds in use.
- **Before / after** (`compare`): an 8px panel grid of aspect, before, after; header row on raised. A changed after-cell gets the blue tint, an unchanged one goes muted. Custom column labels (such as 选了 / 放弃的备选) drop the tint, because they are not a before-and-after.
- **Flow** (`flow`): one main line of 176px raised step nodes joined by hairline arrows. New steps get a green border and a mono 新 tag, the final step a green border and tint; each step may hang an exit box below (red border and tint for errors, plain raised for a normal bypass). Below 900px the line turns vertical.
- **Scenarios** (`scenarios`): a bordered table (场景 / 给定 / 当 / 则 / 状态), header on raised, mono keys. Status words carry the One Meaning Rule: 通过 green, 失败 red, 我替你定的 amber, 未验证 muted; evidence sits under the status in small muted text. With confirmation on, a sixth column holds the same 对 / 不对 segmented control as the confirm panel.
- **Bad data:** any of the four shows one red-tint error line naming the field and the allowed values instead of drawing.

### Notes
6px raised rows with a mono author tag: blue for the developer, purple for AI. Replies sit under a seam with a purple author; resolved notes fade to 60%. Image annotation boxes follow the same colours with a 2px border and a mono number tab; drafts are dashed.

## Do's and Don'ts

### Do:
- **Do** bind every accent to its single meaning: amber waiting on the developer, red wrong / removed / error, green passed / added, blue current / selection / primary, purple figures and AI notes.
- **Do** mark must-read ranges inside a diff with the amber line-number gutter.
- **Do** separate surfaces with 1px seams and the ground / panel / raised tone steps.
- **Do** set code, paths, times, figures, and counts in the system mono stack; everything else in the system sans stack.
- **Do** write UI copy in Chinese: plain, short, conclusion first.
- **Do** keep one submit button per gate; the only extra question is 改完先给我看.
- **Do** define every new colour as a token on both `:root` and `:root[data-theme="light"]`.
- **Do** keep everything inside the single self-contained HTML file, with inline CSS and inline SVG stroke icons (16px, 1.5 stroke, currentColor).

### Don't:
- **Don't** use red for must-read ranges inside a diff; red in a diff means removed.
- **Don't** load hosted, embedded, or CDN fonts, images, or scripts.
- **Don't** add decorative shadows or a second elevation step; the only shadow is the input focus halo.
- **Don't** use an accent hue for decoration, branding, or emphasis outside its state meaning.
- **Don't** bring back side columns, tab strips, pipeline tracks, or the same status in two places.
- **Don't** ask the developer to grade the whole gate on top of their answers; picking a non-recommended option is a decision, not a send-back.
