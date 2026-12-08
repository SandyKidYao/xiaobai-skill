import itertools
from dataclasses import dataclass, field

import payments
from pricing import total
from storage import load, save

_ids = itertools.count(1)


class RefundError(Exception):
    pass


@dataclass
class Order:
    id: int
    items: list
    amount: float
    receipt: str
    status: str = "paid"
    notes: list = field(default_factory=list)
    refund_receipt: str = None


def place_order(items, card, code=None):
    amount = total(items, code)
    paid = payments.charge(amount, card)
    order = Order(id=next(_ids), items=items, amount=amount, receipt=paid["receipt"])
    save(order)
    return order


def refund_order(order_id):
    order = load(order_id)
    if order is None:
        raise RefundError("order not found")
    if order.status != "paid":
        raise RefundError(f"order is {order.status}, cannot refund")
    refunded = payments.refund(order.receipt, order.amount)
    order.status = "refunded"
    order.refund_receipt = refunded["refund"]
    save(order)
    return order
