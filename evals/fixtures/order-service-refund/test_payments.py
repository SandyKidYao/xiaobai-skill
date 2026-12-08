import pytest

from payments import PaymentError, refund


def test_refund_returns_refund_receipt():
    result = refund("r1", 54.0)
    assert result["refund"].startswith("f")
    assert result["receipt"] == "r1"
    assert result["amount"] == 54.0


@pytest.mark.parametrize("amount", [0, -1])
def test_refund_rejects_non_positive_amount(amount):
    with pytest.raises(PaymentError):
        refund("r1", amount)
