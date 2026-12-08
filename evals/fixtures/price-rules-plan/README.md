# price-rules

订单价格计算。`calculate(order)` 先算小计,再依次执行 `RULES` 里的规则:会员折扣 → 优惠券 → 运费。

运行测试:`python -m pytest -q`
