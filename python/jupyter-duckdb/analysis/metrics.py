import pandas as pd

from analysis.db import connect


def revenue_by_country() -> pd.DataFrame:
    con = connect()

    return con.sql(
        """
        SELECT country, sum(amount) AS revenue, count(*) AS orders
        FROM orders
        WHERE status = 'paid'
        GROUP BY country
        ORDER BY revenue DESC
        """
    ).df()
