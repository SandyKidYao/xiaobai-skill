from datetime import date

import pytest

from pricing import Order, calculate


def test_normal_with_shipping():
    assert calculate(Order(items=[("a", 50, 1)])) == 60


def test_free_shipping():
    assert calculate(Order(items=[("a", 100, 1)])) == 100


def test_vip_discount():
    assert calculate(Order(items=[("a", 200, 1)], member_level="vip")) == 190


def test_coupon_after_vip():
    order = Order(items=[("a", 220, 1)], member_level="vip", coupon="FULL200_30")
    assert calculate(order) == 179


def test_invalid_coupon():
    with pytest.raises(ValueError):
        calculate(Order(items=[("a", 100, 1)], coupon="NOPE"))


def test_day_is_recorded():
    assert Order(items=[], day=date(2026, 1, 1)).day == date(2026, 1, 1)
