---
artifact: verify
slug: <slug>
status: draft            # 自测全部通过后改 confirmed;用户验收后改 accepted
review:                  # gated(在把关点停下由开发者通过)| deferred(档位跳过,待事后审阅)| reviewed(事后审阅无问题)| flagged(事后审阅发现问题)
version: 1
based_on: plan.md v1
verified_commit: <git commit 或文件指纹>
---

# 自测记录:<一句话标题>

## 完成证明逐条结果

| 证明 | 命令 / 观察 | 结果 | 证据 |
|---|---|---|---|
| 1 | `pytest` | 通过(<n> passed) | <输出关键片段或文件路径> |
| 2 | … | … | … |

## 干净上下文复核

- 复核者:<子代理 / 结对搭档 / 自己对照(仅交付档的小改动)>
- 对照:spec.md v<n>
- 结论:<逐场景是否符合;发现的事实性偏差>

## 用户视角验证(启用时)

- 授权深度:<只看反应 / 授权修复 / 自主循环>
- case 数:<n>;轨迹:`tmp/xiaobai/user-eval/<slug>/`
- 反馈摘要:<按"哪类用户在什么处境需要什么结果"写,附证据回指>

## 与 spec 的差异

- 有意的:<差异 → 原因 → 是否已告知用户>
- 无意的:<发现的差异 → 处理>

## 剩余风险与未决项

<交付时要告诉用户的事。没有就写"无"。>
