import os
import math
import logging
from typing import Dict, Any, Tuple, Optional, List
import pandas as pd
import numpy as np

logger = logging.getLogger(__name__)

# Service Level Z-Score Table (95% -> 1.645 ≈ 1.65)
Z_SCORE_95 = 1.645
DISCLAIMER_TEXT = "Inventory levels are SIMULATED based on historical demand for demonstration. Not real stock data."


def calculate_safety_stock(
    std_daily_demand: float,
    lead_time_days: int = 7,
    service_level_z: float = Z_SCORE_95,
) -> int:
    """
    Calculate safety stock using standard inventory formula:
    Safety Stock = Z * sqrt(Lead Time) * std(Daily Demand)
    """
    if std_daily_demand <= 0 or lead_time_days <= 0:
        return 1
    raw_safety = service_level_z * math.sqrt(lead_time_days) * std_daily_demand
    return max(1, int(math.ceil(raw_safety)))


def calculate_reorder_point(
    avg_daily_demand: float,
    safety_stock: int,
    lead_time_days: int = 7,
) -> int:
    """
    Calculate Reorder Point (ROP):
    ROP = (Average Daily Demand * Lead Time) + Safety Stock
    """
    lead_time_demand = avg_daily_demand * lead_time_days
    return int(math.ceil(lead_time_demand + safety_stock))


def calculate_reorder_qty(
    forecast_30d: int,
    current_stock: int,
    safety_stock: int,
) -> int:
    """
    Calculate recommended replenishment batch quantity:
    Recommended Qty = max(0, 30-Day Demand Forecast - Current Stock + Safety Stock)
    """
    target_inventory = forecast_30d + safety_stock
    return max(0, int(target_inventory - current_stock))


def simulate_inventory(
    df: pd.DataFrame,
    demand_forecast_df: Optional[pd.DataFrame] = None,
    lead_time_days: int = 7,
    seed: int = 42,
) -> pd.DataFrame:
    """
    Generate simulated inventory levels, safety thresholds, and replenishment orders
    for catalog products based on transaction demand patterns.
    """
    np.random.seed(seed)
    prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
    
    if prod_col not in df.columns:
        return pd.DataFrame()

    df_clean = df.copy()
    df_clean['Order_Date'] = pd.to_datetime(df_clean['Order_Date']).dt.normalize()

    # Calculate total active span
    total_days = max(1, (df_clean['Order_Date'].max() - df_clean['Order_Date'].min()).days)

    # Top products by sales quantity
    top_prods_summary = df_clean.groupby(prod_col).agg(
        total_quantity=('Quantity', 'sum'),
        category=('Category', 'first') if 'Category' in df_clean.columns else ('Quantity', lambda x: 'Standard'),
    ).sort_values(by='total_quantity', ascending=False).reset_index()

    # Build demand forecast lookup if available
    demand_map = {}
    if demand_forecast_df is not None and not demand_forecast_df.empty:
        for _, r in demand_forecast_df.iterrows():
            p_name = str(r['product_name']).strip().lower()
            demand_map[p_name] = {
                'f7': int(r.get('forecast_7d', 0)),
                'f30': int(r.get('forecast_30d', 0)),
            }

    records: List[Dict[str, Any]] = []

    for _, row in top_prods_summary.iterrows():
        prod_name = str(row[prod_col])
        category = str(row['category'])
        prod_df = df_clean[df_clean[prod_col] == prod_name]

        # Calculate daily demand statistics across full date index
        daily_qty_series = prod_df.groupby('Order_Date')['Quantity'].sum()
        avg_daily = max(0.2, round(float(row['total_quantity']) / total_days, 2))
        std_daily = max(0.1, round(float(daily_qty_series.std()) if len(daily_qty_series) > 1 else avg_daily * 0.5, 2))

        # Check demand forecast lookup or use daily average
        lookup_key = prod_name.strip().lower()
        if lookup_key in demand_map:
            f7 = max(1, demand_map[lookup_key]['f7'])
            f30 = max(1, demand_map[lookup_key]['f30'])
        else:
            f7 = max(1, int(math.ceil(avg_daily * 7)))
            f30 = max(1, int(math.ceil(avg_daily * 30)))

        # Compute Safety Stock and Reorder Point
        safety = calculate_safety_stock(std_daily, lead_time_days=lead_time_days)
        reorder_pt = calculate_reorder_point(avg_daily, safety, lead_time_days=lead_time_days)

        # Seeded realistic stock level distribution
        # Generates ~15% Critical, ~25% Low Stock, ~60% Healthy
        sim_multiplier = np.random.uniform(0.3, 2.4)
        current_stock = int(reorder_pt * sim_multiplier)

        if current_stock < safety:
            status = "Critical"
        elif current_stock < reorder_pt:
            status = "Low Stock"
        else:
            status = "Healthy"

        rec_qty = calculate_reorder_qty(f30, current_stock, safety) if status != "Healthy" else 0

        records.append({
            'product_name': prod_name,
            'category': category,
            'current_stock': current_stock,
            'avg_daily_demand': avg_daily,
            'std_daily_demand': std_daily,
            'forecast_7d': f7,
            'forecast_30d': f30,
            'safety_stock': safety,
            'reorder_point': reorder_pt,
            'status': status,
            'recommended_qty': rec_qty,
        })

    # Sort by urgency: Critical -> Low Stock -> Healthy
    status_order = {"Critical": 0, "Low Stock": 1, "Healthy": 2}
    records.sort(key=lambda x: (status_order.get(x['status'], 3), -x['recommended_qty']))

    return pd.DataFrame(records)


def get_inventory_summary(inventory_df: pd.DataFrame) -> Dict[str, int]:
    """Extract aggregated counts by stock status."""
    if inventory_df.empty:
        return {"critical": 0, "low_stock": 0, "healthy": 0, "total": 0}

    counts = inventory_df['status'].value_counts().to_dict()
    return {
        "critical": int(counts.get('Critical', 0)),
        "low_stock": int(counts.get('Low Stock', 0)),
        "healthy": int(counts.get('Healthy', 0)),
        "total": len(inventory_df),
    }


def save_inventory_recommendations(
    inventory_df: pd.DataFrame,
    path: str = 'outputs/inventory_recommendations.csv',
) -> None:
    """Save simulated inventory recommendations to CSV."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    inventory_df.to_csv(path, index=False)
    logger.info(f"✅ Saved {len(inventory_df)} inventory recommendations to {path}")


def run_inventory_optimization(
    df: pd.DataFrame,
    demand_forecast_df: Optional[pd.DataFrame] = None,
    lead_time_days: int = 7,
) -> Tuple[pd.DataFrame, Dict[str, int]]:
    """
    Execute full inventory optimization & restock recommendation engine.
    """
    # If demand_forecast_df is None, check outputs/
    if demand_forecast_df is None and os.path.exists('outputs/demand_forecast.csv'):
        try:
            demand_forecast_df = pd.read_csv('outputs/demand_forecast.csv')
        except Exception:
            demand_forecast_df = None

    inventory_df = simulate_inventory(
        df,
        demand_forecast_df=demand_forecast_df,
        lead_time_days=lead_time_days,
        seed=42,
    )

    summary = get_inventory_summary(inventory_df)
    save_inventory_recommendations(inventory_df)

    return inventory_df, summary
