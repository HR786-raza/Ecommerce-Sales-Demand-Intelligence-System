import os
import json
import logging
from typing import Dict, Any, Tuple, Optional, List
import pandas as pd
import numpy as np
import joblib

from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from src.feature_engineering import add_time_features, add_lag_features, add_rolling_features

logger = logging.getLogger(__name__)

FEATURE_COLUMNS = [
    'order_year',
    'order_month',
    'order_week',
    'order_day',
    'order_dow',
    'order_quarter',
    'is_weekend',
    'lag_1',
    'lag_7',
    'lag_14',
    'lag_30',
    'rolling_mean_7',
    'rolling_mean_14',
    'rolling_mean_30',
]


def prepare_sales_features(
    daily_df: pd.DataFrame,
    target_col: str = 'total_sales'
) -> Tuple[pd.DataFrame, pd.Series, pd.Series]:
    """
    Prepare feature matrix and target series from daily aggregated time series.
    Drops the first 30 rows due to 30-day lag window.
    """
    df = daily_df.copy()
    if 'Order_Date' in df.columns:
        df['Order_Date'] = pd.to_datetime(df['Order_Date'])
        df = df.sort_values(by='Order_Date')

    # Add temporal, lag, and rolling features
    df = add_time_features(df)
    df = add_lag_features(df, target_col=target_col)
    df = add_rolling_features(df, target_col=target_col)

    # Drop NaN rows caused by 30-day lag/rolling windows
    df = df.dropna(subset=FEATURE_COLUMNS + [target_col]).reset_index(drop=True)

    X = df[FEATURE_COLUMNS]
    y = df[target_col]
    dates = df['Order_Date']

    return X, y, dates


def time_based_split(
    X: pd.DataFrame,
    y: pd.Series,
    dates: pd.Series,
    val_size: float = 0.15,
    test_size: float = 0.15,
) -> Tuple[
    pd.DataFrame, pd.DataFrame, pd.DataFrame,
    pd.Series, pd.Series, pd.Series,
    pd.Series, pd.Series, pd.Series,
]:
    """
    Perform strictly chronological train / validation / test partition.
    NO SHUFFLING TO PREVENT TEMPORAL DATA LEAKAGE.
    """
    n = len(X)
    train_end = int(n * (1.0 - val_size - test_size))
    val_end = int(n * (1.0 - test_size))

    X_train, y_train, dates_train = X.iloc[:train_end], y.iloc[:train_end], dates.iloc[:train_end]
    X_val, y_val, dates_val = X.iloc[train_end:val_end], y.iloc[train_end:val_end], dates.iloc[train_end:val_end]
    X_test, y_test, dates_test = X.iloc[val_end:], y.iloc[val_end:], dates.iloc[val_end:]

    return X_train, X_val, X_test, y_train, y_val, y_test, dates_train, dates_val, dates_test


def evaluate_metrics(y_true: pd.Series, y_pred: np.ndarray) -> Dict[str, float]:
    """Calculate MAE, RMSE, and R2 regression metrics."""
    mae = float(mean_absolute_error(y_true, y_pred))
    rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
    r2 = float(r2_score(y_true, y_pred))
    return {
        "MAE": round(mae, 2),
        "RMSE": round(rmse, 2),
        "R2": round(r2, 3),
    }


def baseline_predict(y_train: pd.Series, n_periods: int) -> np.ndarray:
    """Baseline naive predictor: rolling mean of last 7 training observations."""
    last_7_mean = float(y_train.tail(7).mean()) if len(y_train) >= 7 else float(y_train.mean())
    return np.full(shape=n_periods, fill_value=last_7_mean)


def train_all_models(
    X_train: pd.DataFrame,
    y_train: pd.Series,
    X_val: pd.DataFrame,
    y_val: pd.Series,
) -> Dict[str, Dict[str, Any]]:
    """
    Train and benchmark multiple machine learning regression models.
    """
    results: Dict[str, Dict[str, Any]] = {}

    # 1. Baseline Model (Rolling 7-day mean)
    base_preds = baseline_predict(y_train, len(y_val))
    results['Baseline (7D Mean)'] = {
        'model': None,
        'val_preds': base_preds,
        'metrics': evaluate_metrics(y_val, base_preds),
    }

    # 2. Linear Regression
    lr = LinearRegression()
    lr.fit(X_train, y_train)
    lr_preds = lr.predict(X_val)
    results['LinearRegression'] = {
        'model': lr,
        'val_preds': lr_preds,
        'metrics': evaluate_metrics(y_val, lr_preds),
    }

    # 3. Random Forest Regressor
    rf = RandomForestRegressor(n_estimators=100, random_state=42)
    rf.fit(X_train, y_train)
    rf_preds = rf.predict(X_val)
    results['RandomForest'] = {
        'model': rf,
        'val_preds': rf_preds,
        'metrics': evaluate_metrics(y_val, rf_preds),
    }

    # 4. Gradient Boosting Regressor
    gb = GradientBoostingRegressor(n_estimators=100, random_state=42)
    gb.fit(X_train, y_train)
    gb_preds = gb.predict(X_val)
    results['GradientBoosting'] = {
        'model': gb,
        'val_preds': gb_preds,
        'metrics': evaluate_metrics(y_val, gb_preds),
    }

    # 5. Optional XGBoost
    try:
        from xgboost import XGBRegressor
        xgb = XGBRegressor(n_estimators=100, random_state=42, verbosity=0)
        xgb.fit(X_train, y_train)
        xgb_preds = xgb.predict(X_val)
        results['XGBoost'] = {
            'model': xgb,
            'val_preds': xgb_preds,
            'metrics': evaluate_metrics(y_val, xgb_preds),
        }
    except Exception as e:
        logger.info(f"XGBoost omitted: {e}")

    return results


def select_best_model(results_dict: Dict[str, Dict[str, Any]]) -> Tuple[str, Any, Dict[str, float]]:
    """Select model with the lowest validation RMSE."""
    best_name = ""
    best_rmse = float('inf')
    best_model = None
    best_metrics = {}

    for name, item in results_dict.items():
        rmse = item['metrics']['RMSE']
        if rmse < best_rmse and item['model'] is not None:
            best_rmse = rmse
            best_name = name
            best_model = item['model']
            best_metrics = item['metrics']

    if best_model is None:
        best_name = 'LinearRegression'
        best_model = results_dict['LinearRegression']['model']
        best_metrics = results_dict['LinearRegression']['metrics']

    return best_name, best_model, best_metrics


def generate_forecast_iterative(
    model: Any,
    daily_df: pd.DataFrame,
    n_days: int = 30,
    target_col: str = 'total_sales',
) -> pd.DataFrame:
    """
    Generate multi-step future forecasts using iterative roll-forward lag updating.
    Each future day's prediction feeds into subsequent lag_1 and rolling window calculations.
    """
    df = daily_df.copy().sort_values(by='Order_Date')
    
    # Keep historical history buffer for lag extraction
    history_dates = list(pd.to_datetime(df['Order_Date']))
    history_values = list(df[target_col])
    
    last_date = history_dates[-1]
    future_predictions: List[Dict[str, Any]] = []

    for i in range(1, n_days + 1):
        future_date = last_date + pd.Timedelta(days=i)

        # Extract lags from history buffer
        lag_1 = history_values[-1]
        lag_7 = history_values[-7] if len(history_values) >= 7 else history_values[-1]
        lag_14 = history_values[-14] if len(history_values) >= 14 else history_values[-1]
        lag_30 = history_values[-30] if len(history_values) >= 30 else history_values[-1]

        # Extract rolling means
        rolling_7 = float(np.mean(history_values[-7:]))
        rolling_14 = float(np.mean(history_values[-14:]))
        rolling_30 = float(np.mean(history_values[-30:]))

        feature_dict = {
            'order_year': future_date.year,
            'order_month': future_date.month,
            'order_week': int(future_date.isocalendar().week),
            'order_day': future_date.day,
            'order_dow': future_date.dayofweek,
            'order_quarter': future_date.quarter,
            'is_weekend': 1 if future_date.dayofweek in [5, 6] else 0,
            'lag_1': lag_1,
            'lag_7': lag_7,
            'lag_14': lag_14,
            'lag_30': lag_30,
            'rolling_mean_7': rolling_7,
            'rolling_mean_14': rolling_14,
            'rolling_mean_30': rolling_30,
        }

        X_next = pd.DataFrame([feature_dict])[FEATURE_COLUMNS]
        pred_val = float(model.predict(X_next)[0])
        pred_val = max(0.0, pred_val)

        # Append to buffer so next day uses this prediction as lag_1
        history_dates.append(future_date)
        history_values.append(pred_val)

        future_predictions.append({
            'date': future_date.strftime('%Y-%m-%d'),
            'predicted_sales': round(pred_val, 2),
        })

    return pd.DataFrame(future_predictions)


def save_sales_models(
    results_dict: Dict[str, Dict[str, Any]],
    best_name: str,
    best_model: Any,
    best_metrics: Dict[str, float],
    models_dir: str = 'models/',
) -> None:
    """Persist fitted model and benchmark comparison JSON."""
    os.makedirs(models_dir, exist_ok=True)
    model_path = os.path.join(models_dir, 'sales_forecasting_model.pkl')
    joblib.dump(best_model, model_path)

    comp_list = []
    for m_name, item in results_dict.items():
        comp_list.append({
            'model': m_name,
            'mae': item['metrics']['MAE'],
            'rmse': item['metrics']['RMSE'],
            'r2': item['metrics']['R2'],
        })

    comp_json_path = os.path.join(models_dir, 'sales_model_comparison.json')
    with open(comp_json_path, 'w') as f:
        json.dump({
            'best_model': best_name,
            'best_metrics': best_metrics,
            'comparison': comp_list,
        }, f, indent=2)


def run_sales_forecasting(daily_df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame, str, Dict[str, float]]:
    """
    Execute full end-to-end sales forecasting pipeline:
    - Feature extraction
    - Chronological split
    - Multi-model training
    - Validation selection
    - Iterative 30-day rollforward forecast
    - Model persistence
    """
    X, y, dates = prepare_sales_features(daily_df)
    X_train, X_val, X_test, y_train, y_val, y_test, _, _, _ = time_based_split(X, y, dates)

    results = train_all_models(X_train, y_train, X_val, y_val)
    best_name, best_model, val_metrics = select_best_model(results)

    # Retrain best model on combined train+val before final forecast
    X_full_train = pd.concat([X_train, X_val])
    y_full_train = pd.concat([y_train, y_val])
    best_model.fit(X_full_train, y_full_train)

    forecast_30d = generate_forecast_iterative(best_model, daily_df, n_days=30)
    forecast_7d = forecast_30d.head(7).copy()

    save_sales_models(results, best_name, best_model, val_metrics)

    # Save to outputs/
    os.makedirs('outputs', exist_ok=True)
    forecast_30d.to_csv('outputs/sales_forecast.csv', index=False)

    comparison_df = pd.DataFrame([
        {
            'model': name,
            'mae': item['metrics']['MAE'],
            'rmse': item['metrics']['RMSE'],
            'r2': item['metrics']['R2'],
        }
        for name, item in results.items()
    ])

    return comparison_df, forecast_7d, forecast_30d, best_name, val_metrics


# =========================================================================
# PRODUCT DEMAND FORECASTING
# =========================================================================

def create_product_daily_demand(df: pd.DataFrame, product_name: str) -> pd.DataFrame:
    """Create continuous daily quantity timeline for a specific product."""
    prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
    prod_df = df[df[prod_col].astype(str).str.lower() == product_name.strip().lower()].copy()
    
    if prod_df.empty:
        return pd.DataFrame()

    prod_df['Order_Date'] = pd.to_datetime(prod_df['Order_Date']).dt.normalize()
    daily = prod_df.groupby('Order_Date')['Quantity'].sum().reset_index()

    min_date = df['Order_Date'].min()
    max_date = df['Order_Date'].max()
    full_idx = pd.date_range(start=min_date, end=max_date, freq='D', name='Order_Date')

    daily = daily.set_index('Order_Date').reindex(full_idx).fillna(0).reset_index()
    daily = daily.rename(columns={'Quantity': 'quantity'})
    return daily


def prepare_demand_features(product_daily_df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series, pd.Series]:
    """Prepare lag and temporal feature matrices for product-level demand forecasting."""
    return prepare_sales_features(product_daily_df, target_col='quantity')


def train_demand_model(X_train: pd.DataFrame, y_train: pd.Series) -> RandomForestRegressor:
    """Train Random Forest regression model on product demand training set."""
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    return model


def forecast_product_demand(
    df: pd.DataFrame,
    product_name: str,
    n_days: int = 30,
) -> Tuple[Optional[pd.DataFrame], Optional[Dict[str, float]]]:
    """Train per-product Random Forest regression for unit demand prediction."""
    daily_prod = create_product_daily_demand(df, product_name)
    if daily_prod.empty or len(daily_prod[daily_prod['quantity'] > 0]) < 10:
        return None, None

    X, y, dates = prepare_demand_features(daily_prod)
    if len(X) < 30:
        return None, None

    X_train, X_val, _, y_train, y_val, _, _, _, _ = time_based_split(X, y, dates, val_size=0.2, test_size=0.0)

    model = train_demand_model(X_train, y_train)
    val_preds = model.predict(X_val)
    metrics = evaluate_metrics(y_val, val_preds)

    # Retrain on full series
    model.fit(X, y)

    forecast_df = generate_forecast_iterative(model, daily_prod, n_days=n_days, target_col='quantity')
    forecast_df = forecast_df.rename(columns={'predicted_sales': 'predicted_quantity'})

    return forecast_df, metrics


def forecast_all_products(df: pd.DataFrame, top_n: int = 20) -> pd.DataFrame:
    """Forecast 7-day and 30-day demand for top N products by total quantity."""
    prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
    top_prods = (
        df.groupby(prod_col)['Quantity']
        .sum()
        .sort_values(ascending=False)
        .head(top_n)
        .index.tolist()
    )

    records = []
    for prod in top_prods:
        f_df, metrics = forecast_product_demand(df, str(prod), n_days=30)
        if f_df is not None and metrics is not None:
            f7_sum = int(f_df.head(7)['predicted_quantity'].sum())
            f30_sum = int(f_df['predicted_quantity'].sum())
            records.append({
                'product_name': str(prod),
                'forecast_7d': f7_sum,
                'forecast_30d': f30_sum,
                'mae': metrics['MAE'],
                'rmse': metrics['RMSE'],
                'status': 'forecasted',
            })
        else:
            # Fallback estimation for products with sparse observations
            prod_qty = df[df[prod_col] == prod]['Quantity'].sum()
            avg_daily = max(0.5, prod_qty / 365.0)
            records.append({
                'product_name': str(prod),
                'forecast_7d': int(avg_daily * 7),
                'forecast_30d': int(avg_daily * 30),
                'mae': None,
                'rmse': None,
                'status': 'sparse_fallback',
            })

    summary_df = pd.DataFrame(records)
    os.makedirs('outputs', exist_ok=True)
    summary_df.to_csv('outputs/demand_forecast.csv', index=False)
    return summary_df
