"""The answers stay the same, and getting them stops reading whole tables (pytest -> TAP)."""

import time
from datetime import date

import pytest

from orders import list_orders

REQUESTS = {
    "first page": {},
    "customer": {"email": "customer777@example.com"},
    "day": {"day": date(2026, 6, 10)},
}


def ids(orders: list[dict]) -> list[int]:
    return [order["id"] for order in orders]


def expected_ids(connection, where: str, offset: int = 0) -> list[int]:
    rows = connection.execute(
        f"SELECT id FROM orders WHERE {where} ORDER BY created_at DESC, id DESC LIMIT 50 OFFSET {offset}"
    )

    return [row[0] for row in rows]


def test_first_page_has_the_newest_orders(conn, connection):
    assert ids(list_orders(conn)) == expected_ids(connection, "TRUE")


def test_later_pages_go_on_where_the_last_one_stopped(conn, connection):
    assert ids(list_orders(conn, page=2)) == expected_ids(connection, "TRUE", 50)
    assert ids(list_orders(conn, page=400)) == expected_ids(connection, "TRUE", 19950)


def test_an_order_has_its_customer_and_total(conn, connection):
    order = list_orders(conn)[0]
    lines, total = connection.execute(
        "SELECT count(*), sum(quantity * unit_price_cents) FROM order_lines WHERE order_id = %s", (order["id"],)
    ).fetchone()
    name, email = connection.execute(
        "SELECT name, email FROM customers JOIN orders ON customer_id = customers.id WHERE orders.id = %s",
        (order["id"],),
    ).fetchone()

    assert order["customer"] == name
    assert order["email"] == email
    assert order["lines"] == lines
    assert order["total_cents"] == total
    assert set(order) == {"id", "status", "created_at", "customer", "email", "lines", "total_cents"}


def test_the_email_matches_in_any_case(conn, connection):
    found = list_orders(conn, email="CUSTOMER775@example.com")

    assert len(found) == 10
    assert ids(found) == expected_ids(connection, "customer_id = 775")


def test_the_day_is_a_day_in_utc(conn, connection):
    where = "created_at >= '2026-06-10 00:00+00' AND created_at < '2026-06-11 00:00+00'"

    assert ids(list_orders(conn, day=date(2026, 6, 10))) == expected_ids(connection, where)


@pytest.mark.parametrize("name", REQUESTS)
def test_runs_only_a_few_queries(conn, name):
    list_orders(conn, **REQUESTS[name])

    assert len(conn.queries) <= 4


@pytest.mark.parametrize("name", REQUESTS)
def test_reads_no_table_from_start_to_end(conn, name):
    list_orders(conn, **REQUESTS[name])

    assert conn.scanned_whole() == []


@pytest.mark.parametrize("name", REQUESTS)
def test_is_quick(connection, name):
    """A second try, so a busy machine doesn't fail it."""
    for _attempt in range(2):
        started = time.perf_counter()
        list_orders(connection, **REQUESTS[name])
        took = time.perf_counter() - started

        if took < 0.1:
            return

    pytest.fail(f"{took * 1000:.0f} ms")
