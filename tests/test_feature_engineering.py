import pytest
import pandas as pd
import numpy as np
from src.feature_engineering import (
    add_time_features,
    add_profit_margin,
    create_daily_sales,
    add_lag_features,
    add_rolling_features,
    compute_rfm,
)


def test_add_time_features():
    df = pd.DataFrame({'Order_Date': ['2025-01-01', '2025-06-15', '2025-12-25']})
    res = add_time_features(df)
    assert 'order_year' in res.columns
    assert 'order_month' in res.columns
    assert 'order_dow' in res.columns
    assert 'is_weekend' in res.columns
    assert res['order_year'].iloc[0] == 2025
    assert res['order_month'].iloc[1] == 6


def test_add_profit_margin_safe_division():
    df = pd.DataFrame({
        'Sales': [100.0, 0.0, 50.0],
        'Profit': [25.0, 10.0, -10.0],
    })
    res = add_profit_margin(df)
    assert res['profit_margin'].iloc[0] == pytest.approx(25.0)
    assert res['profit_margin'].iloc[1] == 0.0 # Division by zero protected
    assert res['profit_margin'].iloc[2] == pytest.approx(-20.0)


def test_create_daily_sales_continuous_dates():
    df = pd.DataFrame({
        'Order_Date': ['2025-01-01', '2025-01-03'], # Jan 2 is missing
        'Order_ID': ['O1', 'O2'],
        'Sales': [100.0, 200.0],
        'Profit': [10.0, 20.0],
        'Quantity': [1, 2],
    })
    daily = create_daily_sales(df)
    assert len(daily) == 3 # Jan 1, Jan 2 (0 fill), Jan 3
    assert daily.iloc[1]['total_sales'] == 0.0
    assert daily.iloc[1]['total_profit'] == 0.0


def test_lag_features_no_future_leakage():
    daily_df = pd.DataFrame({
        'Order_Date': pd.date_range('2025-01-01', periods=10, freq='D'),
        'total_sales': list(range(10, 110, 10)), # 10, 20, 30, ...
    })
    lags = add_lag_features(daily_df)
    assert pd.isna(lags['lag_1'].iloc[0])
    assert lags['lag_1'].iloc[1] == 10 # yesterday's value
    assert lags['lag_1'].iloc[2] == 20


def test_rolling_features_no_future_leakage():
    daily_df = pd.DataFrame({
        'Order_Date': pd.date_range('2025-01-01', periods=10, freq='D'),
        'total_sales': [10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
    })
    rolling = add_rolling_features(daily_df)
    # Rolling mean should NOT include current day value (uses shift(1))
    assert pd.isna(rolling['rolling_mean_7'].iloc[0])
    assert rolling['rolling_mean_7'].iloc[1] == 10.0
    assert rolling['rolling_mean_7'].iloc[2] == pytest.approx(15.0) # mean of (10, 20)


def test_compute_rfm_metrics():
    df = pd.DataFrame({
        'Customer_ID': ['C1', 'C1', 'C2'],
        'Order_ID': ['O1', 'O2', 'O3'],
        'Order_Date': ['2025-01-01', '2025-01-10', '2025-01-05'],
        'Sales': [100.0, 150.0, 50.0],
        'Profit': [10.0, 20.0, 5.0],
    })
    rfm = compute_rfm(df, reference_date=pd.Timestamp('2025-01-15'))
    assert len(rfm) == 2
    c1 = rfm[rfm['Customer_ID'] == 'C1'].iloc[0]
    assert c1['frequency'] == 2
    assert c1['monetary'] == pytest.approx(250.0)
    assert c1['recency'] == 5 # 2025-01-15 - 2025-01-10
    assert c1['avg_order_value'] == pytest.approx(125.0)
