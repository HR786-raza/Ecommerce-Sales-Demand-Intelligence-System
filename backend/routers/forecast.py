import os
import json
from typing import Optional, List
from fastapi import APIRouter, Query, Depends, HTTPException
import pandas as pd
from backend.services.data_service import get_df
from backend.schemas.responses import SalesForecastResponse, DemandForecastResponse

router = APIRouter(prefix="/forecast", tags=["Forecasting"])


@router.get("/products-list", response_model=List[str])
def get_forecast_products_list():
    """Retrieve list of products available for demand forecasting."""
    demand_csv = 'outputs/demand_forecast.csv'
    if os.path.exists(demand_csv):
        try:
            df = pd.read_csv(demand_csv)
            if 'product_name' in df.columns:
                return sorted(df['product_name'].dropna().unique().tolist())
        except Exception:
            pass
    return []


@router.get("/sales", response_model=SalesForecastResponse)
def get_sales_forecast(
    days: int = Query(30, ge=1, le=90),
    df: pd.DataFrame = Depends(get_df),
):
    """Retrieve historical sales + ML forecast series and model comparison table."""
    forecast_csv = 'outputs/sales_forecast.csv'
    comp_json = 'models/sales_model_comparison.json'

    # Extract historical daily sales (last 90 days)
    df_clean = df.copy()
    df_clean['Order_Date'] = pd.to_datetime(df_clean['Order_Date']).dt.normalize()
    daily_hist = df_clean.groupby('Order_Date')['Sales'].sum().reset_index()
    daily_hist = daily_hist.sort_values(by='Order_Date').tail(90)

    historical = [
        {"date": r['Order_Date'].strftime('%Y-%m-%d'), "sales": round(float(r['Sales']), 2)}
        for _, r in daily_hist.iterrows()
    ]

    forecast_points = []
    model_name = "GradientBoostingRegressor"
    mae = 0.0
    rmse = 0.0
    r2 = 0.0
    comparison = []

    if os.path.exists(comp_json):
        try:
            with open(comp_json, 'r') as f:
                comp_data = json.load(f)
                model_name = comp_data.get('best_model', 'GradientBoostingRegressor')
                best_metrics = comp_data.get('best_metrics', {})
                mae = float(best_metrics.get('MAE', 0.0))
                rmse = float(best_metrics.get('RMSE', 0.0))
                r2 = float(best_metrics.get('R2', 0.0))
                comparison = comp_data.get('comparison', [])
        except Exception:
            pass

    if os.path.exists(forecast_csv):
        try:
            fdf = pd.read_csv(forecast_csv)
            fdf = fdf.head(days)
            for _, r in fdf.iterrows():
                forecast_points.append({
                    "date": str(r['date']),
                    "predicted_sales": round(float(r.get('predicted_sales', r.get('sales', 0))), 2),
                })
        except Exception:
            pass

    if not forecast_points:
        # Fallback projection if model has not been trained yet
        last_date = pd.to_datetime(historical[-1]['date']) if historical else pd.Timestamp.now()
        avg_hist = float(daily_hist['Sales'].mean()) if not daily_hist.empty else 1000.0
        for i in range(1, days + 1):
            future_date = (last_date + pd.Timedelta(days=i)).strftime('%Y-%m-%d')
            forecast_points.append({
                "date": future_date,
                "predicted_sales": round(avg_hist, 2),
            })

    return {
        "model_name": model_name,
        "mae": round(mae, 2),
        "rmse": round(rmse, 2),
        "r2": round(r2, 3),
        "historical": historical,
        "forecast": forecast_points,
        "model_comparison": comparison,
    }


@router.get("/demand", response_model=DemandForecastResponse)
def get_demand_forecast(
    product: str = Query(..., description="Product Name"),
    days: int = Query(30, ge=1, le=90),
    df: pd.DataFrame = Depends(get_df),
):
    """Retrieve per-product historical daily quantity + demand forecast."""
    prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
    prod_df = df[df[prod_col].astype(str).str.lower() == product.strip().lower()].copy()

    if prod_df.empty:
        return {
            "product_name": product,
            "historical": [],
            "forecast_7d": [],
            "forecast_30d": [],
            "insufficient_data": True,
        }

    prod_df['Order_Date'] = pd.to_datetime(prod_df['Order_Date']).dt.normalize()
    daily_prod = prod_df.groupby('Order_Date')['Quantity'].sum().reset_index()
    daily_prod = daily_prod.sort_values(by='Order_Date').tail(60)

    historical = [
        {"date": r['Order_Date'].strftime('%Y-%m-%d'), "quantity": int(r['Quantity'])}
        for _, r in daily_prod.iterrows()
    ]

    # Check if precomputed demand exists
    demand_csv = 'outputs/demand_forecast.csv'
    f7_qty = 0
    f30_qty = 0
    mae = None
    rmse = None

    if os.path.exists(demand_csv):
        try:
            d_df = pd.read_csv(demand_csv)
            match = d_df[d_df['product_name'].astype(str).str.lower() == product.strip().lower()]
            if not match.empty:
                r = match.iloc[0]
                f7_qty = int(r.get('forecast_7d', 0))
                f30_qty = int(r.get('forecast_30d', 0))
                mae = float(r.get('mae', 0)) if not pd.isna(r.get('mae')) else None
                rmse = float(r.get('rmse', 0)) if not pd.isna(r.get('rmse')) else None
        except Exception:
            pass

    last_date = pd.to_datetime(historical[-1]['date']) if historical else pd.Timestamp.now()
    avg_qty = float(daily_prod['Quantity'].mean()) if not daily_prod.empty else 1.0

    forecast_7d = []
    for i in range(1, 8):
        forecast_7d.append({
            "date": (last_date + pd.Timedelta(days=i)).strftime('%Y-%m-%d'),
            "predicted_quantity": max(0, round(avg_qty, 1)),
        })

    forecast_30d = []
    for i in range(1, 31):
        forecast_30d.append({
            "date": (last_date + pd.Timedelta(days=i)).strftime('%Y-%m-%d'),
            "predicted_quantity": max(0, round(avg_qty, 1)),
        })

    return {
        "product_name": product,
        "mae": round(mae, 2) if mae is not None else None,
        "rmse": round(rmse, 2) if rmse is not None else None,
        "historical": historical,
        "forecast_7d": forecast_7d,
        "forecast_30d": forecast_30d,
        "insufficient_data": len(prod_df) < 5,
    }
