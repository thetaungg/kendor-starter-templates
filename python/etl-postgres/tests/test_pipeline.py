from sqlalchemy import text

from etl.pipeline import run


def scalar(engine, sql):
    with engine.connect() as conn:
        return conn.execute(text(sql)).scalar()


def test_emails_are_normalised(engine):
    run(engine)

    assert scalar(engine, "SELECT count(*) FROM customers WHERE email <> lower(trim(email))") == 0


def test_duplicate_customers_are_merged(engine):
    run(engine)

    assert scalar(engine, "SELECT count(*) FROM customers WHERE email = 'ana@example.com'") == 1


def test_orders_for_unknown_customers_are_skipped(engine):
    run(engine)

    assert scalar(engine, "SELECT count(*) FROM orders WHERE id = 103") == 0


def test_amounts_are_stored_in_cents(engine):
    run(engine)

    assert scalar(engine, "SELECT amount_cents FROM orders WHERE id = 102") == 12050


def test_timestamps_are_utc(engine):
    run(engine)

    hour = scalar(engine, "SELECT extract(hour FROM ordered_at AT TIME ZONE 'UTC') FROM orders WHERE id = 101")
    assert hour == 7
