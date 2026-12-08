from orders import place_order


def main():
    order = place_order([("book", 30.0, 2), ("pen", 5.0, 1)], card="4111", code="WELCOME10")
    print(f"order {order.id}: {order.amount} ({order.receipt})")


if __name__ == "__main__":
    main()
