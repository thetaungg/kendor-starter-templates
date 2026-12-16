import os

from pyspark.sql import SparkSession

# /tmp is noexec, so Spark's native libraries (Snappy for Parquet) and shuffle files live on the cache disk.
SCRATCH = "/opt/kendor/cache/spark"


def get_spark(app_name: str = "kendor-job") -> SparkSession:
    os.makedirs(SCRATCH, exist_ok=True)

    return (
        SparkSession.builder.master("local[2]")
        .appName(app_name)
        .config("spark.driver.extraJavaOptions", f"-Djava.io.tmpdir={SCRATCH}")
        .config("spark.local.dir", SCRATCH)
        .config("spark.sql.shuffle.partitions", "4")
        .config("spark.ui.enabled", "false")
        .getOrCreate()
    )
