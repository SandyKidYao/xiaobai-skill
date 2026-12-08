_orders = {}


def save(order):
    _orders[order.id] = order
    return order.id


def load(order_id):
    return _orders.get(order_id)
