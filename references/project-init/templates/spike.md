---
artifact: spike
slug: <slug>
status: draft            # draft | confirmed(结论已经用户确认)
result:                  # confirmed | refuted | inconclusive(证实 / 证伪 / 未定)
date: <YYYY-MM-DD>
timebox: <如"2 小时"或"3 轮尝试">
affects: <ADR-NNNN>
---

# Spike:<要回答的问题>

## 问题

<一个能用"是/否"或一个数字回答的问题,如"免费版的 X API 能否在 500ms 内返回 100 条结果"。>

## 为什么要做

<答错的代价是什么,为什么读文档和推理定不下。>

## 成功判定

<什么结果算证实,什么算证伪。开始实验前写好,不事后调整。>

## 实验

- 环境:<版本、平台、账号类型>
- 代码:`tmp/xiaobai/project-init/spikes/<slug>/`(用完即弃,不进主代码库)
- 做了什么:<步骤>

## 证据

<运行的命令与关键输出、测到的数字、截图位置。来自真实运行,不来自推断。>

## 结论

<证实 / 证伪 / 未定。未定时写清卡在哪、还需要什么才能定。>

## 对决策的影响

<对 affects 里的 ADR 意味着什么:可以 accepted,还是要改选型。构建时要注意的坑。>
