import sys

from pyspark.sql import DataFrame
from pyspark.sql import functions as F

from jobs.spark import get_spark


def daily_revenue(orders: DataFrame) -> DataFrame:
    """Revenue and order count per day and country, for completed orders only."""
    completed = orders.filter(F.col("status") == "completed")

    return (
        completed.groupBy(F.to_date("created_at").alias("day"), "country")
        .agg(
            F.round(F.sum("amount"), 2).alias("revenue"),
            F.count("*").alias("orders"),
        )
        .orderBy("day", "country")
    )


def main(source: str, target: str) -> None:
    spark = get_spark("daily-revenue")

    orders = spark.read.csv(source, header=True, inferSchema=True)

    daily_revenue(orders).write.mode("overwrite").parquet(target)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data/orders.csv", "out/daily_revenue")
    get_spark().stop()
