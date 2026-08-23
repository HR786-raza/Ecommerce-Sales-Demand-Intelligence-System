import pytest
import pandas as pd
import numpy as np
from src.forecasting import (
    prepare_sales_features,
    time_based_split,
    evaluate_metrics,
    train_all_models,
    select_best_model,
    generate_forecast_iterative,
)


def test_time_based_split_chronological():
    X = pd.DataFrame({'val': range(100)})
    y = pd.Series(range(100))
    dates = pd.Series(pd.date_range('2025-01-01', periods=100, freq='D'))

    X_tr, X_va, X_te, y_tr, y_va, y_te, d_tr, d_va, d_te = time_based_split(
        X, y, dates, val_size=0.15, test_size=0.15
    )
    assert len(X_tr) == 70
    assert len(X_va) == 15
    assert len(X_te) == 15
    assert d_tr.iloc[-1] < d_va.iloc[0] # Strictly chronological
    assert d_va.iloc[-1] < d_te.iloc[0]


def test_evaluate_metrics():
    y_true = pd.Series([10.0, 20.0, 30.0])
    y_pred = np.array([12.0, 18.0, 32.0])
    metrics = evaluate_metrics(y_true, y_pred)
    assert 'MAE' in metrics
    assert 'RMSE' in metrics
    assert 'R2' in metrics
    assert metrics['MAE'] == pytest.approx(2.0)


def test_train_all_models():
    np.random.seed(42)
    daily_df = pd.DataFrame({
        'Order_Date': pd.date_range('2024-01-01', periods=120, freq='D'),
        'total_sales': np.random.uniform(500, 2000, size=120),
    })
    X, y, dates = prepare_sales_features(daily_df)
    X_tr, X_va, _, y_tr, y_va, _, _, _, _ = time_based_split(X, y, dates)

    results = train_all_models(X_tr, y_tr, X_va, y_va)
    assert 'Baseline (7D Mean)' in results
    assert 'LinearRegression' in results
    assert 'RandomForest' in results
    assert 'GradientBoosting' in results

    best_name, best_model, metrics = select_best_model(results)
    assert best_model is not None
    assert 'RMSE' in metrics


def test_generate_forecast_iterative():
    np.random.seed(42)
    daily_df = pd.DataFrame({
        'Order_Date': pd.date_range('2024-01-01', periods=60, freq='D'),
        'total_sales': np.random.uniform(500, 2000, size=60),
    })
    X, y, dates = prepare_sales_features(daily_df)
    from sklearn.linear_model import LinearRegression
    model = LinearRegression()
    model.fit(X, y)

    forecast_df = generate_forecast_iterative(model, daily_df, n_days=14)
    assert len(forecast_df) == 14
    assert 'predicted_sales' in forecast_df.columns
    assert 'date' in forecast_df.columns
