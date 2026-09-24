---
artifact: backlog
project: <project-slug>
status: draft
version: 1
confirmed_at:
supersedes:
based_on: mvp.md v1
---

# MVP Backlog:<项目名>

按顺序执行。每项都是纵向切片(从界面到存储做完的一小段可用功能),逐项进入开发循环。用户确认本 backlog 即批量确认各项的意图。

| # | 项 | 意图摘要 | 覆盖故事 | 开发循环目录 | 状态 |
|---|---|---|---|---|---|
| 0 | 行走骨架 | 按工程约定建脚手架,落地 token 与配置,接通 CI,打通一条贯穿所有容器的最薄端到端路径。完成证明:干净克隆后一条命令跑起来、CI 全绿 | — | dev/walking-skeleton/ | 待办 / 进行中 / 已交付 |
| 1 | <…> | <一两句:做完后用户能做到什么> | U1 | dev/<slug>/ | |
| 2 | … | … | U2、U3 | … | |

## 排序理由

<为什么是这个顺序:先打通核心旅程的主干,再补分支;风险高的尽早做。>

## 不在 backlog 里的

<mvp.md 里 Should 及以下的故事,留到 MVP 之后。>
