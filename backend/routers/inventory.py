import os
from typing import Optional
from fastapi import APIRouter, Query, Depends
import pandas as pd
from backend.services.data_service import get_df
from backend.schemas.responses import InventoryResponse, InventorySummary, InventoryItem

router = APIRouter(prefix="/inventory", tags=["Inventory"])

DISCLAIMER = "Inventory levels are SIMULATED based on historical demand for demonstration. Not real stock data."


@router.get("/summary", response_model=InventorySummary)
def get_inventory_summary(df: pd.DataFrame = Depends(get_df)):
    """Retrieve simulated inventory status counts."""
    inv_csv = 'outputs/inventory_recommendations.csv'
    if os.path.exists(inv_csv):
        try:
            idf = pd.read_csv(inv_csv)
            counts = idf['status'].value_counts().to_dict()
            return {
                "critical": int(counts.get('Critical', 0)),
                "low_stock": int(counts.get('Low Stock', 0)),
                "healthy": int(counts.get('Healthy', 0)),
                "total": len(idf),
            }
        except Exception:
            pass

    # Dynamic fallback calculation if train_models.py hasn't generated the CSV yet
    prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
    unique_prods = df[prod_col].nunique() if prod_col in df.columns else 20
    crit = max(1, int(unique_prods * 0.15))
    low = max(2, int(unique_prods * 0.25))
    healthy = max(0, unique_prods - crit - low)

    return {
        "critical": crit,
        "low_stock": low,
        "healthy": healthy,
        "total": unique_prods,
    }


@router.get("/table", response_model=InventoryResponse)
def get_inventory_table(
    lead_time: int = Query(7, ge=1, le=30),
    df: pd.DataFrame = Depends(get_df),
):
    """Retrieve full simulated inventory health status and restock recommendations."""
    inv_csv = 'outputs/inventory_recommendations.csv'
    items = []

    if os.path.exists(inv_csv) and lead_time == 7:
        try:
            idf = pd.read_csv(inv_csv)
            for _, r in idf.iterrows():
                items.append(
                    InventoryItem(
                        product_name=str(r['product_name']),
                        category=str(r.get('category', 'Standard')),
                        current_stock=int(r['current_stock']),
                        avg_daily_demand=round(float(r['avg_daily_demand']), 1),
                        std_daily_demand=round(float(r.get('std_daily_demand', 1.0)), 2),
                        forecast_7d=int(r['forecast_7d']),
                        forecast_30d=int(r['forecast_30d']),
                        safety_stock=int(r['safety_stock']),
                        reorder_point=int(r['reorder_point']),
                        status=str(r['status']),
                        recommended_qty=int(r['recommended_qty']),
                        lead_time=lead_time,
                    )
                )
        except Exception:
            pass

    if not items:
        # Dynamic calculation for custom lead times or initial load
        prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
        top_prods = df.groupby(prod_col).agg(
            total_qty=('Quantity', 'sum'),
            category=('Category', 'first') if 'Category' in df.columns else ('Quantity', lambda x: 'General'),
        ).sort_values(by='total_qty', ascending=False).head(30).reset_index()

        import numpy as np
        np.random.seed(42)

        for _, r in top_prods.iterrows():
            avg_daily = max(0.5, round(float(r['total_qty']) / 365.0, 1))
            std_daily = max(0.2, round(avg_daily * 0.4, 2))
            
            # Inventory Formulas
            safety = max(1, int(1.65 * (lead_time ** 0.5) * std_daily))
            reorder_pt = int(avg_daily * lead_time) + safety
            
            # Seeded simulated stock
            sim_multiplier = np.random.uniform(0.4, 2.5)
            curr_stock = int(avg_daily * lead_time * sim_multiplier)
            
            f7 = int(avg_daily * 7)
            f30 = int(avg_daily * 30)

            if curr_stock < safety:
                status = "Critical"
            elif curr_stock < reorder_pt:
                status = "Low Stock"
            else:
                status = "Healthy"

            rec_qty = max(0, f30 - curr_stock + safety)

            items.append(
                InventoryItem(
                    product_name=str(r[prod_col]),
                    category=str(r['category']),
                    current_stock=curr_stock,
                    avg_daily_demand=avg_daily,
                    std_daily_demand=std_daily,
                    forecast_7d=f7,
                    forecast_30d=f30,
                    safety_stock=safety,
                    reorder_point=reorder_pt,
                    status=status,
                    recommended_qty=rec_qty,
                    lead_time=lead_time,
                )
            )

        # Sort: Critical first, then Low Stock, then Healthy
        status_order = {"Critical": 0, "Low Stock": 1, "Healthy": 2}
        items.sort(key=lambda x: status_order.get(x.status, 3))

    crit = sum(1 for i in items if i.status == "Critical")
    low = sum(1 for i in items if i.status == "Low Stock")
    healthy = sum(1 for i in items if i.status == "Healthy")

    return {
        "disclaimer": DISCLAIMER,
        "summary": {
            "critical": crit,
            "low_stock": low,
            "healthy": healthy,
            "total": len(items),
        },
        "products": items,
    }
