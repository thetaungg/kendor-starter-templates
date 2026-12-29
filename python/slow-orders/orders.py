"""The orders page: newest first, 50 at a time, with the customer and the total of each order."""

from datetime import date

import psycopg

PAGE_SIZE = 50


def list_orders(
    conn: psycopg.Connection,
    page: int = 1,
    email: str | None = None,
    day: date | None = None,
) -> list[dict]:
    """`email` matches in any case. `day` is a day in UTC."""
    where = "TRUE"
    values = []

    if email:
        where += " AND customer_id IN (SELECT id FROM customers WHERE lower(email) = lower(%s))"
        values.append(email)

    if day:
        where += " AND to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') = %s"
        values.append(day.isoformat())

    rows = conn.execute(
        f"SELECT * FROM orders WHERE {where} ORDER BY created_at DESC, id DESC LIMIT %s OFFSET %s",
        [*values, PAGE_SIZE, (page - 1) * PAGE_SIZE],
    ).fetchall()

    result = []

    for order_id, customer_id, status, created_at in rows:
        customer = conn.execute("SELECT name, email FROM customers WHERE id = %s", (customer_id,)).fetchone()
        lines = conn.execute("SELECT * FROM order_lines WHERE order_id = %s", (order_id,)).fetchall()
        total = 0

        for line in lines:
            total += line[3] * line[4]

        result.append(
            {
                "id": order_id,
                "status": status,
                "created_at": created_at.isoformat(),
                "customer": customer[0],
                "email": customer[1],
                "lines": len(lines),
                "total_cents": total,
            }
        )

    return result
