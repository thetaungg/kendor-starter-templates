from pathlib import Path

import pandas as pd
from sqlalchemy import Engine, text

from etl.db import make_engine

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def extract(data_dir: Path = DATA_DIR) -> tuple[pd.DataFrame, pd.DataFrame]:
    customers = pd.read_csv(data_dir / "customers.csv")
    orders = pd.read_csv(data_dir / "orders.csv")

    return customers, orders


def transform_customers(customers: pd.DataFrame) -> pd.DataFrame:
    result = customers.copy()
    result["email"] = result["email"].str.strip().str.lower()
    result["signed_up_on"] = pd.to_datetime(result["signed_up_on"]).dt.date
    result["country"] = result["country"].str.upper().fillna("ZZ")
    result = result.sort_values("id").drop_duplicates(subset="email", keep="first")

    return result


def transform_orders(orders: pd.DataFrame, customers: pd.DataFrame) -> pd.DataFrame:
    result = orders.copy()
    result = result[result["customer_id"].isin(customers["id"])]
    result = result.dropna(subset=["amount"])
    result["ordered_at"] = pd.to_datetime(result["ordered_at"], utc=True, format="ISO8601")
    result["amount_cents"] = (result["amount"] * 100).round().astype("Int64")
    result = result.drop(columns=["amount"])

    return result


def load(engine: Engine, customers: pd.DataFrame, orders: pd.DataFrame) -> None:
    with engine.begin() as conn:
        conn.execute(text("TRUNCATE orders, customers"))
        customers.to_sql("customers", conn, if_exists="append", index=False)
        orders.to_sql("orders", conn, if_exists="append", index=False)


def run(engine: Engine, data_dir: Path = DATA_DIR) -> None:
    customers, orders = extract(data_dir)
    clean_customers = transform_customers(customers)
    load(engine, clean_customers, transform_orders(orders, clean_customers))


if __name__ == "__main__":
    run(make_engine())
    print("Loaded.")
