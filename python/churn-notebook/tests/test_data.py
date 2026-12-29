from analysis.churn import connect, dashboard_churn


def test_the_three_tables_have_rows():
    con = connect()

    for table in ["customers", "subscriptions", "payments"]:
        assert con.sql(f"SELECT count(*) FROM {table}").fetchall()[0][0] > 1000


def test_the_dashboard_query_covers_january_to_april():
    assert len(dashboard_churn(connect())) == 4
