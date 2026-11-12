---
artifact: spec
slug: fix-threshold
status: accepted
review: deferred
level: 交付
version: 1
---

# spec:满减门槛的比较方式

## 行为规格

- **S1** 给定 FULL200_30,当订单正好 200,则不减(保持现状:门槛是"超过 200")。
- **S2** 给定 FULL200_30,当订单 201,则减 30。
