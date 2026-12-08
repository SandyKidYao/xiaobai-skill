DISCOUNTS = {"WELCOME10": 0.9, "VIP20": 0.8}


def subtotal(items):
    return sum(price * qty for _, price, qty in items)


def total(items, code=None):
    amount = subtotal(items)
    if code in DISCOUNTS:
        amount = round(amount * DISCOUNTS[code], 2)
    return amount
