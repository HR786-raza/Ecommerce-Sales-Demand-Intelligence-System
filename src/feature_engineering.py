from typing import Tuple, Optional
import pandas as pd
import numpy as np


def add_time_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Extract calendar and temporal features from Order_Date.
    """
    df = df.copy()
    if 'Order_Date' not in df.columns:
        return df

    date_series = pd.to_datetime(df['Order_Date'])
    df['order_year'] = date_series.dt.year
    df['order_month'] = date_series.dt.month
    df['order_week'] = date_series.dt.isocalendar().week.astype(int)
    df['order_day'] = date_series.dt.day
    df['order_dow'] = date_series.dt.dayofweek
    df['order_quarter'] = date_series.dt.quarter
    df['is_weekend'] = df['order_dow'].apply(lambda x: 1 if x in [5, 6] else 0)

    return df


def add_profit_margin(df: pd.DataFrame) -> pd.DataFrame:
    """
    Compute profit margin percentage with division-by-zero protection.
    """
    df = df.copy()
    if 'Profit' in df.columns and 'Sales' in df.columns:
        # Avoid division by zero
        sales = df['Sales'].replace(0, np.nan)
        df['profit_margin'] = ((df['Profit'] / sales) * 100).fillna(0.0).round(2)
    else:
        df['profit_margin'] = 0.0

    return df


def create_daily_sales(df: pd.DataFrame) -> pd.DataFrame:
    """
    Aggregate transaction dataset to a continuous daily frequency time series.
    """
    df = df.copy()
    df['Order_Date'] = pd.to_datetime(df['Order_Date']).dt.normalize()

    daily = df.groupby('Order_Date').agg(
        total_sales=('Sales', 'sum'),
        total_profit=('Profit', 'sum'),
        total_qty=('Quantity', 'sum'),
        order_count=('Order_ID', 'nunique') if 'Order_ID' in df.columns else ('Sales', 'count'),
    ).reset_index()

    # Reindex to guarantee complete uninterrupted chronological timeline
    min_date = daily['Order_Date'].min()
    max_date = daily['Order_Date'].max()
    full_idx = pd.date_range(start=min_date, end=max_date, freq='D', name='Order_Date')

    daily = daily.set_index('Order_Date').reindex(full_idx).fillna({
        'total_sales': 0.0,
        'total_profit': 0.0,
        'total_qty': 0,
        'order_count': 0,
    }).reset_index()

    return daily


def add_lag_features(daily_df: pd.DataFrame, target_col: str = 'total_sales') -> pd.DataFrame:
    """
    Add strictly historical lag features (shift forward) ensuring ZERO data leakage.
    """
    df = daily_df.copy()
    df['lag_1'] = df[target_col].shift(1)
    df['lag_7'] = df[target_col].shift(7)
    df['lag_14'] = df[target_col].shift(14)
    df['lag_30'] = df[target_col].shift(30)
    return df


def add_rolling_features(daily_df: pd.DataFrame, target_col: str = 'total_sales') -> pd.DataFrame:
    """
    Add strictly historical rolling mean features (shift(1) before rolling) to prevent data leakage.
    """
    df = daily_df.copy()
    # Shift by 1 so current day target is never included in the rolling calculation
    past_series = df[target_col].shift(1)
    df['rolling_mean_7'] = past_series.rolling(window=7, min_periods=1).mean()
    df['rolling_mean_14'] = past_series.rolling(window=14, min_periods=1).mean()
    df['rolling_mean_30'] = past_series.rolling(window=30, min_periods=1).mean()
    return df


def compute_rfm(df: pd.DataFrame, reference_date: Optional[pd.Timestamp] = None) -> pd.DataFrame:
    """
    Calculate customer-level Recency, Frequency, and Monetary metrics.
    """
    df = df.copy()
    df['Order_Date'] = pd.to_datetime(df['Order_Date'])

    if reference_date is None:
        reference_date = df['Order_Date'].max() + pd.Timedelta(days=1)

    customer_group = df.groupby('Customer_ID')

    rfm = customer_group.agg(
        recency=('Order_Date', lambda dates: (reference_date - dates.max()).days),
        frequency=('Order_ID', 'nunique') if 'Order_ID' in df.columns else ('Sales', 'count'),
        monetary=('Sales', 'sum'),
        total_profit=('Profit', 'sum') if 'Profit' in df.columns else ('Sales', lambda x: 0),
    ).reset_index()

    rfm['avg_order_value'] = (rfm['monetary'] / rfm['frequency'].replace(0, 1)).round(2)
    rfm['recency'] = rfm['recency'].astype(int)
    rfm['frequency'] = rfm['frequency'].astype(int)
    rfm['monetary'] = rfm['monetary'].round(2)

    return rfm


def run_feature_engineering(
    df: pd.DataFrame,
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Run complete feature engineering pipeline on cleaned dataset:
    Returns: (enriched_df, daily_sales_df, rfm_df)
    """
    # 1. Enriched transactions
    enriched_df = add_time_features(df)
    enriched_df = add_profit_margin(enriched_df)

    # 2. Daily time series with lags & rolling windows
    daily_df = create_daily_sales(enriched_df)
    daily_df = add_time_features(daily_df)
    daily_df = add_lag_features(daily_df)
    daily_df = add_rolling_features(daily_df)

    # 3. Customer RFM DataFrame
    rfm_df = compute_rfm(enriched_df)

    return enriched_df, daily_df, rfm_df
