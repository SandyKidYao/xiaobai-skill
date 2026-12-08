import itertools
from dataclasses import dataclass, field

import payments
from pricing import total
from storage import save

_ids = itertools.count(1)


@dataclass
class Order:
    id: int
    items: list
    amount: float
    receipt: str
    status: str = "paid"
    notes: list = field(default_factory=list)


def place_order(items, card, code=None):
    amount = total(items, code)
    paid = payments.charge(amount, card)
    order = Order(id=next(_ids), items=items, amount=amount, receipt=paid["receipt"])
    save(order)
    return order
