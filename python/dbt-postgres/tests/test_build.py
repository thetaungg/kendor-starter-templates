def scalar(db, sql):
    with db.cursor() as cur:
        cur.execute(sql)
        return cur.fetchone()[0]


def test_dbt_build_passes(build):
    success, failed = build

    assert success, "dbt build failed: " + ", ".join(failed)


def test_refunds_are_not_revenue(build, db):
    revenue = scalar(db, "select revenue from analytics.customer_revenue where customer_id = 1")

    assert float(revenue) == 19.99


def test_every_customer_is_listed(build, db):
    assert scalar(db, "select count(*) from analytics.customer_revenue") == 4
