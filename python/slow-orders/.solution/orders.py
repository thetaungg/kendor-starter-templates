"""The orders page: newest first, 50 at a time, with the customer and the total of each order."""

from datetime import date, datetime, timedelta, timezone

import psycopg

PAGE_SIZE = 50


def list_orders(
    conn: psycopg.Connection,
    page: int = 1,
    email: str | None = None,
    day: date | None = None,
    after: tuple[datetime, int] | None = None,
) -> list[dict]:
    """`email` matches in any case. `day` is a day in UTC. `after` is the `created_at` and `id` of the last
    order on the page before: it starts there instead of reading past every newer order like `page` does."""
    where = "TRUE"
    values = []

    if email:
        # Looked up first, so PostgreSQL knows it's one customer and reads their orders from the index.
        rows = conn.execute("SELECT id FROM customers WHERE lower(email) = lower(%s)", (email,)).fetchall()
        where += " AND customer_id = ANY(%s)"
        values.append([row[0] for row in rows])

    if day:
        # A range on the column itself can use its index; a function around the column can't.
        start = datetime(day.year, day.month, day.day, tzinfo=timezone.utc)
        where += " AND created_at >= %s AND created_at < %s"
        values += [start, start + timedelta(days=1)]

    if after:
        where += " AND (created_at, id) < (%s, %s)"
        values += after

    # The 50 orders first, then the customer and the lines of only those.
    rows = conn.execute(
        f"""
        WITH shown AS (
            SELECT id, customer_id, status, created_at
            FROM orders
            WHERE {where}
            ORDER BY created_at DESC, id DESC
            LIMIT %s OFFSET %s
        )
        SELECT shown.id, shown.status, shown.created_at, customers.name, customers.email, totals.lines, totals.cents
        FROM shown
        JOIN customers ON customers.id = shown.customer_id
        CROSS JOIN LATERAL (
            SELECT count(*) AS lines, coalesce(sum(quantity * unit_price_cents), 0) AS cents
            FROM order_lines
            WHERE order_id = shown.id
        ) AS totals
        ORDER BY shown.created_at DESC, shown.id DESC
        """,
        [*values, PAGE_SIZE, (page - 1) * PAGE_SIZE],
    ).fetchall()

    result = []

    for order_id, status, created_at, name, customer_email, lines, total in rows:
        result.append(
            {
                "id": order_id,
                "status": status,
                "created_at": created_at.isoformat(),
                "customer": name,
                "email": customer_email,
                "lines": lines,
                "total_cents": total,
            }
        )

    return result
