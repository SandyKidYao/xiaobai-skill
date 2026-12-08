# order-service

一个极小的下单服务,用来演示和测试。

- `app.py`:命令行入口,`python app.py` 下一个示例订单。
- `orders.py`:下单流程。
- `pricing.py`:计价与折扣。
- `payments.py`:扣款(假的支付网关)。
- `storage/`:内存存储。

运行测试:`python -m pytest -q`
