import datetime

from jobs.daily_revenue import daily_revenue, main


def test_counts_only_completed_orders(spark):
    orders = spark.createDataFrame(
        [
            (1, "2026-11-01 09:00:00", "DE", "completed", 10.0),
            (2, "2026-11-01 10:00:00", "DE", "refunded", 99.0),
            (3, "2026-11-01 11:00:00", "DE", "completed", 5.5),
        ],
        ["order_id", "created_at", "country", "status", "amount"],
    )

    rows = daily_revenue(orders).collect()

    assert len(rows) == 1
    assert rows[0]["day"] == datetime.date(2026, 11, 1)
    assert rows[0]["revenue"] == 15.5
    assert rows[0]["orders"] == 2


def test_writes_parquet(spark, tmp_path):
    target = str(tmp_path / "daily_revenue")

    main("data/orders.csv", target)

    written = spark.read.parquet(target)

    assert written.count() > 0
    assert set(written.columns) == {"day", "country", "revenue", "orders"}
