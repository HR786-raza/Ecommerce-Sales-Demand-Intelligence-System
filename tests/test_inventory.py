import pytest
import pandas as pd
from src.inventory import (
    calculate_safety_stock,
    calculate_reorder_point,
    calculate_reorder_qty,
    simulate_inventory,
    get_inventory_summary,
)


def test_safety_stock_formula():
    # Z=1.645, Lead Time=7 -> sqrt(7) ≈ 2.6457, std=2.0 -> 1.645 * 2.6457 * 2 ≈ 8.7 -> ceil = 9
    safety = calculate_safety_stock(std_daily_demand=2.0, lead_time_days=7)
    assert safety >= 8


def test_reorder_point_formula():
    # avg_daily = 5.0, lead_time = 7 -> 35.0 + safety (10) = 45
    rop = calculate_reorder_point(avg_daily_demand=5.0, safety_stock=10, lead_time_days=7)
    assert rop == 45


def test_reorder_qty_formula():
    # forecast_30d = 150, current_stock = 20, safety = 15 -> (150 - 20 + 15) = 145
    qty = calculate_reorder_qty(forecast_30d=150, current_stock=20, safety_stock=15)
    assert qty == 145


def test_simulate_inventory_output_structure():
    df = pd.DataFrame({
        'Product': ['Item A', 'Item B', 'Item C'],
        'Category': ['Electronics', 'Home', 'Fashion'],
        'Quantity': [100, 50, 20],
        'Order_Date': ['2025-01-01', '2025-01-10', '2025-01-20'],
    })
    inv_df = simulate_inventory(df, lead_time_days=7, seed=42)
    assert len(inv_df) == 3
    assert 'product_name' in inv_df.columns
    assert 'current_stock' in inv_df.columns
    assert 'safety_stock' in inv_df.columns
    assert 'reorder_point' in inv_df.columns
    assert 'status' in inv_df.columns
    assert 'recommended_qty' in inv_df.columns

    summary = get_inventory_summary(inv_df)
    assert summary['total'] == 3
    assert summary['critical'] + summary['low_stock'] + summary['healthy'] == 3
