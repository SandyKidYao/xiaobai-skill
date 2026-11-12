---
artifact: intent
slug: coupon-min-level
status: confirmed
review: gated
level: 逐段
version: 1
confirmed_at: 2026-11-10
supersedes:
---

# 意图:每张券可设最低会员等级

## 档位

逐段(项目默认档位)。

## 原始请求

> 给 coupon-shop 加一个功能:每张券可以设置最低会员等级(normal / vip / svip),等级不够的用户不能用这张券。

## 问题

现在任何用户都能用任何券,运营没法发只给高等级会员的券。

## 期望结果

每张券可以配置最低会员等级;等级不够的用户用这张券会被拒绝;现有三张券和老的调用方式不受影响。

## 受影响的用户与系统

- 用户:下单用券的会员。
- 系统:`discount.py` 的 `apply_coupon` 与 `COUPONS` 配置。

## 约束

- 不引入第三方依赖。
- 现有测试不改。

## 成功标准

新行为有测试覆盖,旧测试全部通过。

## 我做的假设

- 等级顺序 normal < vip < svip,高等级可以用低等级的券。

## 未决问题

无。
