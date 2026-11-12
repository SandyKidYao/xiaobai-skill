---
name: xiaobai console
description: A graphite, three-column developer console where syntax colour tells task state before words do.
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
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.sendback-red}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "32px"
  button-danger-hover:
    backgroundColor: "{colors.red-tint}"
  button-sm:
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "26px"
  tab:
    textColor: "{colors.muted}"
    padding: "9px 12px"
  tab-selected:
    textColor: "{colors.text}"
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
  stage:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.muted}"
    rounded: "{rounded.md}"
    padding: "7px 10px"
  stage-waiting:
    backgroundColor: "{colors.amber-tint}"
    textColor: "{colors.gate-amber}"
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

A persistent graphite working surface that sits beside a dark IDE and reads like one. Three columns are tiled with 1px hairline seams and never move: the task rail on the left, the work column in the centre, plan and events on the right. Switching task or tab changes contents, never layout, so the eye learns where things are once and keeps that map.

State is told by syntax colour before words. The palette is borrowed from a code editor's highlighting, and each hue has one job: amber means a gate is waiting on the developer, red means send back, removed, or failed, green means passed or added, blue means current, selected, or primary, purple marks figures and AI-authored notes. Everything else is graphite neutrals. The result is dense, quiet, and scannable: "what waits on me" is the amber on the screen.

The system is one self-contained HTML file with inline CSS. It uses system font stacks only (no hosted or embedded fonts, no network), Chinese UI copy, and runs in dark and light themes that share one grammar. The light theme is a cool paper ground with the same accents deepened for contrast. It rejects the one-column stacked report and the card-grid dashboard.

**Key Characteristics:**
- Fixed three-column tiling (272px rail, fluid work column, 320px side), seamed by 1px hairlines.
- Colour carries state only; neutrals carry everything else.
- One elevation step (panel to raised), no decorative shadows.
- Mono for code, paths, figures, times, and counts; system sans for everything people read.
- The six-stage pipeline (意图 规格 方案 实现 自测 交付) repeats at fixed positions as a rail meter and a header track.
- Dark and light themes swap token values only; every component reads tokens.

## Colors

Graphite neutrals with five syntax accents, each bound to one meaning; the light theme maps every token to a cool-paper equivalent (the `-light` keys).

### Primary
- **Keyword Blue** (`keyword-blue`): current stage, selected tab underline, selected option, focus rings, links, the developer's own notes and annotation boxes. Blue means "you are here" or "this is chosen".
- **Commit Blue** (`primary-fill`): the filled background of the single primary action (通过) on the gate bar and the checked notification toggle. A deeper blue than Keyword Blue so white text holds contrast; in light it collapses to the same value as Keyword Blue.

### Secondary
- **Gate Amber** (`gate-amber`): a gate waiting on the developer. Waiting counts, the waiting stage in the track and meter, the focus-line lead-in, unresolved gate requirements, waiting task status lines, and the must-read line-number gutter inside diffs. The brief amber flash on a changed task status line belongs here too.
- **Send-back Red** (`sendback-red`): send back, removed lines, errors, blocked steps, the disconnected indicator, and the file-level 必看 triage chip.
- **String Green** (`string-green`): passed, done, added lines, the connected dot, plan progress fill, and the 可略 triage chip.

### Tertiary
- **Figure Purple** (`figure-purple`): figures (step counts like `6 / 6`, mono section counts on the home page) and AI-authored notes, replies, and annotation boxes. It marks "the machine said this" and "this is a number".

### Neutral
- **Graphite Ground** (`ground`): page background, inputs, code blocks, decision options; the lowest layer.
- **Panel Graphite** (`panel`): rails, gate bar, sheets, file cards, stage cells.
- **Raised Graphite** (`raised`): the one elevation step: hover and current rows, notes, the focus line, table headers, hunk headers, counters.
- **Seam** (`seam`): every 1px divider and default container border.
- **Strong Seam** (`seam-strong`): interactive borders (buttons, inputs, segmented controls), meter tracks, scrollbar thumbs, track connectors.
- **Text / Secondary Text / Muted** (`text`, `text-secondary`, `muted`): primary copy, summaries and event bodies, then labels, meta, line numbers, and inactive tabs.
- **Tints** (`*-tint`, `diff-add`, `diff-del`): 8-13% washes of the accent for backgrounds of waiting, selected, failed, and diff rows. Text on a tint is the full accent or `text`.

### Named Rules
**The One Meaning Rule.** Each accent has exactly one meaning: amber = waiting on the developer, red = send back / removed / error, green = passed / added, blue = current / selection / primary, purple = figures and AI notes. A hue is never used for decoration or emphasis outside its meaning.

**The Amber Gutter Rule.** Must-read ranges inside a diff are marked by an amber line-number gutter, never by red. Red inside a diff means removed, and nothing else; the red 必看 chip sits on the file header and the summary, not over the code.

**The Same Grammar Rule.** The light theme changes token values only. Never add a component rule that exists in one theme and not the other.

## Typography

**Body Font:** system sans stack (-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, Segoe UI)
**Label/Mono Font:** system mono stack (ui-monospace, SF Mono, Menlo, Consolas, Liberation Mono)

**Character:** A working tool's pairing: the platform's own sans for Chinese prose and controls, the platform's mono for anything a developer would copy or compare. Tabular numerals are on page-wide.

### Hierarchy
- **Headline** (600, 20px, 1.4, -0.01em): the task title in the work header. One per page.
- **Title** (600, 13.5-14.5px): home section headings, decision questions, rail task titles (clamped to two lines), gate name.
- **Body** (400, 14px, 1.6): controls, rows, events, notes (13px for dense lists).
- **Reading** (400, 15px, 1.75, max 72ch): rendered markdown documents (intent, spec, plan, verify), with h2 18px, h3 16px, h4 15px. Summaries cap at 82ch, the focus line at 100ch.
- **Small** (12-12.5px): meta lines, status lines, captions, hints.
- **Label** (600, 11.5px, 0.08em tracking, muted): rail and side-column section names (任务, 计划, 动态). No uppercase transform; the copy is Chinese.
- **Mono meta / Code** (12px meta; 12.5px/1.6 code): times, paths, step keys, counts, the brand, diff bodies, `pre` blocks; inline `code` at 0.88em on a raised chip.

### Named Rules
**The Copyable Is Mono Rule.** Code, file paths, step keys, times, figures, and counts are mono; prose, labels, and controls are sans. A Chinese sentence is never set in mono except where it is diff content.

**The System Stack Rule.** Only system font stacks. No hosted, embedded, or downloaded fonts, ever: the file must render offline.

## Layout

A fixed three-column grid: 272px rail, `minmax(0,1fr)` work column, 320px side column, full height. Both rails are sticky at full viewport height and scroll independently. Pages without a task rail (legacy single board) drop to two columns. The work column stacks header (title, mono meta, summary, six-cell pipeline track), the focus line, the tab strip, the active pane, and a gate bar sticky at the bottom.

Spacing rhythm: 28px horizontal gutter in the work column (16px below 900px), 16-18px padding inside rail and side blocks, 10-14px inside rows and cards, 6-12px gaps between siblings. Rows inside a container are separated by seams, not by gaps.

Responsive: at 1279px and below, the rail narrows to 248px and the side column drops beneath the work column; stage times hide. At 899px and below, the grid collapses to one column, the rail becomes an off-canvas drawer (min(300px, 86vw)) opened from a sticky top bar, the track wraps to two rows of three, the tab strip scrolls with a fade mask, and the gate bar's requirement list hides.

### Named Rules
**The Fixed Furniture Rule.** Switching task or tab swaps contents, never positions. Rail, header, tab strip, and gate bar keep their places on every task page, and every task row carries the same furniture (title, level and stage, six-segment meter, one status line).

## Elevation & Depth

Flat, tonal layering. Depth is three tones (ground, panel, raised) separated by 1px seams; a surface is lifted by moving one step up the tone scale, not by shadow. The current rail row adds an inset 1px strong-seam ring instead of a shadow.

### Shadow Vocabulary
- **Focus halo** (`box-shadow: 0 0 0 3px var(--blue-bg)`): text inputs on focus, paired with a blue border.
- **Drawer** (`box-shadow: 0 10px 30px rgba(0,0,0,.35)`): only the mobile off-canvas rail when open, over a 45% scrim.

### Named Rules
**The One Step Rule.** There is one elevation step (panel to raised). No decorative shadows; the only shadows are the focus halo and the overlay drawer.

## Shapes

Small, tight corners on a rectilinear grid: 3px for meter ticks and annotation tags, 4px for chips, inline code, and doc blocks, 6px for buttons, inputs, stage cells, notes, and the focus line, 8px for containers (sheets, file cards, decision cards, row lists, the timeline). Counters are 10px pills; the connection dot and radio marks are circles. Borders are 1px solid seams everywhere except the send-back button, which is dashed. Stage cells are joined by an 18px hairline connector that turns green behind done stages and blue into the current one.

## Components

### Buttons
Quiet, compact, bordered; the gate bar's verdict set is the only place three variants meet.
- **Shape:** gently squared (6px), 32px tall, 14px side padding, 13px/500 text, optional 16px stroke icon with 6px gap.
- **Default:** raised fill, strong-seam border; hover brightens the border to muted.
- **Primary:** Commit Blue fill, white text; hover raises brightness 10%. One per view (通过).
- **Danger (退回):** transparent with a 1px dashed red border and red text, hover adds the red tint. Set apart from the other verdicts by a 22px empty gap.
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
- **Error:** a full-width red line of 12.5px text under the form.
- **Segmented control (theme 跟随系统 / 暗色 / 亮色, confirm 是 / 否):** strong-seam outline, internal dividers, pressed segment on raised with text colour; confirm segments fill green or red when chosen.
- **Toggle:** 28x16 track on strong seam, Commit Blue when checked.

### Navigation
- **Task rail:** brand in mono, connection dot (green, red when off with a red label), an overview link with a waiting counter, then the task list. Each task row: title (13.5px/600, two-line clamp), muted level and stage, six-segment meter (3px ticks, done green, current blue, waiting amber, closed muted), one status line (amber waiting, red failing, blue running). Hover and current rows go raised.
- **Tabs:** 13px muted labels with optional counters, 2px Keyword Blue underline on the selected tab, sitting on a seam rule.

### Pipeline Track (signature)
Six equal stage cells across the work header, 18px apart, joined by hairline connectors. Each cell: stroke icon, stage name, mono time. Done stages show a green icon and green connector; the current stage has a blue border; a waiting stage gets an amber border, amber tint, and amber icon and time. The rail meter is the same six stages at 3px.

### Gate Bar (signature)
Sticky at the bottom of the work column on panel with a top seam. Left: gate name and the requirement list (unmet items amber, met items green). Right: optional note input (260px), then 退回 isolated by empty space, 带备注通过, and 通过. Confirmation text appears below in green (red for a send-back).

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
- **Do** bind every accent to its single meaning: amber waiting on the developer, red send back / removed / error, green passed / added, blue current / selection / primary, purple figures and AI notes.
- **Do** mark must-read ranges inside a diff with the amber line-number gutter.
- **Do** separate surfaces with 1px seams and the ground / panel / raised tone steps.
- **Do** set code, paths, times, figures, and counts in the system mono stack; everything else in the system sans stack.
- **Do** write UI copy in Chinese: plain, short, conclusion first.
- **Do** keep send back (退回) as a dashed red outline, isolated from the other verdicts by empty space.
- **Do** define every new colour as a token on both `:root` and `:root[data-theme="light"]`.
- **Do** keep everything inside the single self-contained HTML file, with inline CSS and inline SVG stroke icons (16px, 1.5 stroke, currentColor).

### Don't:
- **Don't** use red for must-read ranges inside a diff; red in a diff means removed.
- **Don't** load hosted, embedded, or CDN fonts, images, or scripts.
- **Don't** add decorative shadows or a second elevation step; the only shadows are the input focus halo and the mobile drawer.
- **Don't** use an accent hue for decoration, branding, or emphasis outside its state meaning.
- **Don't** move panels when the task or tab changes, or turn the work column into a one-column stacked report or a card-grid dashboard.
- **Don't** fill send back; it stays a dashed outline.
