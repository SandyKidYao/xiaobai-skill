import itertools

_ids = itertools.count(1)


class PaymentError(Exception):
    pass


def charge(amount, card):
    if amount <= 0:
        raise PaymentError("amount must be positive")
    if not card.startswith("4"):
        raise PaymentError("card declined")
    return {"receipt": f"r{next(_ids)}", "amount": amount}


def refund(receipt, amount):
    if amount <= 0:
        raise PaymentError("amount must be positive")
    return {"refund": f"f{next(_ids)}", "receipt": receipt, "amount": amount}
