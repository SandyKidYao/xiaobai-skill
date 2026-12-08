import pytest

import payments
from orders import RefundError, place_order, refund_order
from payments import PaymentError
from storage import load


def test_place_order_saves_and_discounts():
    order = place_order([("book", 30.0, 2)], card="4111", code="WELCOME10")
    assert order.amount == 54.0
    assert load(order.id) is order


def test_declined_card():
    with pytest.raises(PaymentError):
        place_order([("book", 30.0, 1)], card="5111")


@pytest.fixture
def refund_calls(monkeypatch):
    calls = []
    real_refund = payments.refund

    def spy(receipt, amount):
        result = real_refund(receipt, amount)
        calls.append((receipt, amount, result["refund"]))
        return result

    monkeypatch.setattr(payments, "refund", spy)
    return calls


def test_refund_paid_order(refund_calls):
    order = place_order([("book", 30.0, 2)], card="4111", code="WELCOME10")
    refunded = refund_order(order.id)
    [(receipt, amount, gateway_refund)] = refund_calls
    assert (receipt, amount) == (order.receipt, 54.0)
    assert refunded.status == "refunded"
    assert refunded.refund_receipt == gateway_refund
    assert load(order.id).status == "refunded"


def test_refund_twice_raises(refund_calls):
    order = place_order([("book", 30.0, 1)], card="4111")
    refund_order(order.id)
    first_refund_receipt = order.refund_receipt
    with pytest.raises(RefundError):
        refund_order(order.id)
    assert len(refund_calls) == 1
    assert load(order.id).status == "refunded"
    assert load(order.id).refund_receipt == first_refund_receipt


def test_refund_gateway_failure_keeps_order_paid(monkeypatch):
    order = place_order([("book", 30.0, 1)], card="4111")

    def failing_refund(receipt, amount):
        raise PaymentError("gateway unavailable")

    monkeypatch.setattr(payments, "refund", failing_refund)
    with pytest.raises(PaymentError):
        refund_order(order.id)
    assert load(order.id).status == "paid"
    assert load(order.id).refund_receipt is None


def test_refund_unknown_order_raises(refund_calls):
    with pytest.raises(RefundError):
        refund_order(999_999)
    assert refund_calls == []
