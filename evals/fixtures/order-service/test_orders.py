import pytest

from orders import place_order
from payments import PaymentError
from storage import load


def test_place_order_saves_and_discounts():
    order = place_order([("book", 30.0, 2)], card="4111", code="WELCOME10")
    assert order.amount == 54.0
    assert load(order.id) is order


def test_declined_card():
    with pytest.raises(PaymentError):
        place_order([("book", 30.0, 1)], card="5111")
