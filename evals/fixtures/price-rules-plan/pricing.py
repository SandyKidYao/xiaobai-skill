"""订单价格计算:先算商品小计,再按顺序跑一串价格规则。

加新的优惠或加价:写一个 (order, price) -> price 的函数,按生效顺序放进 RULES。
"""

from dataclasses import dataclass, field
from datetime import date

FREE_SHIPPING_THRESHOLD = 99
SHIPPING_FEE = 10

# 券码 -> (满足金额, 减免金额)
COUPONS = {
    "FULL100_10": (100, 10),
    "FULL200_30": (200, 30),
}


@dataclass
class Order:
    items: list  # [(sku, 单价, 数量)]
    member_level: str = "normal"  # normal | vip
    coupon: str | None = None
    day: date = field(default_factory=date.today)


def subtotal(order: Order) -> float:
    return sum(price * qty for _, price, qty in order.items)


def member_discount(order: Order, price: float) -> float:
    """VIP 打 95 折。"""
    if order.member_level == "vip":
        return price * 0.95
    return price


def coupon_rule(order: Order, price: float) -> float:
    """满减券:满足金额才减。"""
    if order.coupon is None:
        return price
    if order.coupon not in COUPONS:
        raise ValueError("invalid coupon")
    threshold, off = COUPONS[order.coupon]
    if price >= threshold:
        return price - off
    return price


def shipping_fee(order: Order, price: float) -> float:
    """不满包邮门槛加运费。"""
    if price < FREE_SHIPPING_THRESHOLD:
        return price + SHIPPING_FEE
    return price


RULES = [member_discount, coupon_rule, shipping_fee]


def calculate(order: Order) -> float:
    price = subtotal(order)
    for rule in RULES:
        price = rule(order, price)
    return round(price, 2)
