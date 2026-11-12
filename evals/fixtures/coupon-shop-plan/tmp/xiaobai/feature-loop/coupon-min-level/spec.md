---
artifact: spec
slug: coupon-min-level
status: confirmed
review: gated
version: 1
confirmed_at: 2026-11-11
based_on: intent.md v1
---

# 规格:每张券可设最低会员等级

## 需要裁决的点(已裁决)

- 等级不够时:抛 `ValueError("level too low")`(开发者在规格把关时选定)。
- `apply_coupon` 增加可选参数 `level`,默认 `"normal"`(开发者选定)。

## 行为规格

- **S1** 给定 VIP 券,当 normal 用户使用,则报错 `level too low`。
- **S2** 给定 VIP 券,当 svip 用户使用,则正常满减。
- **S3** 给定老代码不传 level,当使用现有三张券,则结果和以前一样。
- **S4** 给定 level 写成不认识的值,当使用任何券,则报错 `invalid level`。
