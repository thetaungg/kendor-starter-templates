from analysis.metrics import revenue_by_country


def test_refunds_are_left_out():
    result = revenue_by_country()
    spain = result[result["country"] == "ES"]

    assert float(spain["revenue"].iloc[0]) == 19.99


def test_largest_market_comes_first():
    result = revenue_by_country()

    assert result["country"].iloc[0] == "FR"
