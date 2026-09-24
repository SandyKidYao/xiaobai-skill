---
artifact: roadmap
project: <project-slug>
started_at: <YYYY-MM-DD>
artifact_dir: docs/
---

# 项目路线图:<项目名>

跨会话的事实来源。每过一个把关点更新阶段表;回退时在变更记录里写一行。

## 阶段

| # | 阶段 | 状态 | 产物 | 确认日期 |
|---|---|---|---|---|
| 1 | 愿景 | 未开始 / 进行中 / 已确认 | product/vision.md | |
| 2 | MVP 需求 | | product/mvp.md | |
| 3 | 体验设计 | 或"不适用:无界面" | design/ | |
| 4 | 架构与选型 | | tech/architecture.md、tech/adr/ | |
| 5 | Spike | 或"不适用:无关键不确定性" | tech/spikes/ | |
| 6 | 工程约定 | | tech/conventions.md | |
| 7 | MVP 构建 | 已完成 <n>/<m> 项 | product/backlog.md、dev/ | |
| 8 | MVP 验收 | | 本文件验收节 | |

## 决策索引

单向门决策一行一条,链接到它所在的产物或 ADR。

| 决策 | 结论 | 记录 |
|---|---|---|
| 目标用户 | <…> | product/vision.md |
| MVP 范围 | <…> | product/mvp.md |
| 主技术栈 | <…> | tech/adr/0001-<slug>.md |

## 未决问题

<跨阶段遗留的问题,标注要在哪个阶段解决。没有就写"无"。>

## MVP 验收(第 8 阶段填写)

| 成功标准 | 证据 | 结果 |
|---|---|---|
| <mvp.md 里的标准> | <命令输出、截图、操作记录的位置> | 达成 / 未达成 / 未验证 |

## 回顾(第 8 阶段填写)

- 已验证的假设:<…>
- 仍未验证的假设:<…>
- 需要重新审视的决定:<… → 对应 ADR>
- MVP 之后的候选方向:<…>

## 变更记录

- <YYYY-MM-DD> <发生了什么,如"Spike S2 证伪,回到第 4 阶段改数据库选型">
