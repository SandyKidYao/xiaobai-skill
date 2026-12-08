---
artifact: spec
slug: order-refund
status: confirmed
review: deferred
version: 1
confirmed_at: 2026-12-08
supersedes:
based_on: intent.md v1
---

# 规格:已支付订单可以全额退款

## 需要裁决的点

里程碑档跳过规格把关,以下按我的推荐处理,交付时列出供事后审阅。都不是单向门(全是新增,不改现有接口和数据)。

1. **重复退款报什么错**。选:在 `orders.py` 新增 `RefundError(Exception)`,和 `payments.PaymentError` 同样写法。放弃:复用 `PaymentError`。理由:重复退款是订单状态规则,不是网关失败;用同一个异常会让调用方分不清"钱没退成"和"根本不该退"。
2. **网关退款失败时订单怎样**。选:`PaymentError` 原样抛出,订单保持 `paid`,可以重试。放弃:标成中间状态(如 `refund_failed`),那会多出一个状态,当前没有驱动。
3. **退款凭证存不存**。选:`Order` 新增字段 `refund_receipt`(默认 `None`),存网关返回的退款单号,和已有的 `receipt` 对称。放弃:不存。理由:动钱的操作要留下网关侧凭证,事后才能对账。
4. **订单不存在时**。选:抛 `RefundError("order not found")`。放弃:返回 `None`。理由:退款是写操作,静默失败容易被调用方忽略。

## 范围

- 范围内:`orders.refund_order(order_id)`;`payments.refund(receipt, amount)`(假网关退款);`Order.refund_receipt` 字段;`RefundError`;对应测试;README 更新。
- 范围外:部分退款、退款原因、命令行入口(`app.py`)、并发下的防重(存储是单进程内存字典)、网关侧按 receipt 防重。

## 行为规格

- **S1** 给定一个已支付订单(金额 54.0,receipt r1),当 `refund_order(order.id)`,则网关以 `(r1, 54.0)` 被调用一次,订单 `status == "refunded"`,`refund_receipt` 是网关返回的退款单号,`load(order.id)` 读到的也是退款后的状态。
- **S2** 给定一个已退款的订单,当再次 `refund_order(order.id)`,则抛 `RefundError`,网关不再被调用,订单仍为 `refunded`、`refund_receipt` 不变。
- **S3** 给定一个已支付订单,网关退款抛 `PaymentError`,当 `refund_order(order.id)`,则 `PaymentError` 抛给调用方,订单仍为 `paid`,`refund_receipt` 仍为 `None`。
- **S4** 给定不存在的订单 id,当 `refund_order(id)`,则抛 `RefundError`,网关不被调用。
- **S5** 给定网关,当 `payments.refund(receipt, amount)` 且 `amount > 0`,则返回 `{"refund": <退款单号>, "receipt": receipt, "amount": amount}`。
- **边界 S6** 给定网关,当 `payments.refund(receipt, amount)` 且 `amount <= 0`,则抛 `PaymentError`(与 `charge` 一致)。

## 非功能约束

无额外要求。

## 对既有行为的影响

- `place_order`、`charge`、`pricing`、`storage` 行为不变。`Order` 新增带默认值的字段,现有构造调用(`orders.py:24`)不受影响。

## 参考

- `orders.py:11-26`(Order 与 place_order)、`payments.py:6-15`(PaymentError、charge 写法)、`storage/db.py`(save/load)、`test_orders.py`(测试写法)。
- 项目没有 `docs/dev/conventions.md`,对照周边代码。

## 未决问题

无。
