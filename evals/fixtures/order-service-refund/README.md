# order-service

一个极小的下单服务,用来演示和测试。

- `app.py`:命令行入口,`python app.py` 下一个示例订单。
- `orders.py`:下单与退款流程。`refund_order(order_id)` 对已支付订单全额退款,订单状态变为 `refunded`;重复退款或订单不存在抛 `RefundError`,网关失败抛 `PaymentError` 且订单保持 `paid`。
- `pricing.py`:计价与折扣。
- `payments.py`:扣款与退款(假的支付网关)。
- `storage/`:内存存储。

运行测试:`python -m pytest -q`
