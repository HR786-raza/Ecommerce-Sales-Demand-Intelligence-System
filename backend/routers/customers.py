import os
from typing import Optional, List
from fastapi import APIRouter, Query, Depends, HTTPException
import pandas as pd
from backend.services.data_service import get_df, apply_filters
from backend.schemas.responses import (
    CustomerMetricsResponse,
    TopCustomerItem,
    CustomerSegmentItem,
    CustomerRFMItem,
)
from src.analytics import customer_metrics, top_customers

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.get("/metrics", response_model=CustomerMetricsResponse)
def get_customer_metrics(
    start: Optional[str] = Query(None),
    end: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    sub_category: Optional[str] = Query(None),
    segment: Optional[str] = Query(None),
    df: pd.DataFrame = Depends(get_df),
):
    filtered_df = apply_filters(
        df,
        start=start,
        end=end,
        region=region,
        category=category,
        sub_category=sub_category,
        segment=segment,
    )
    return customer_metrics(filtered_df)


@router.get("/top", response_model=List[TopCustomerItem])
def get_top_customers(
    n: int = Query(10, ge=1, le=100),
    start: Optional[str] = Query(None),
    end: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    sub_category: Optional[str] = Query(None),
    segment: Optional[str] = Query(None),
    df: pd.DataFrame = Depends(get_df),
):
    filtered_df = apply_filters(
        df,
        start=start,
        end=end,
        region=region,
        category=category,
        sub_category=sub_category,
        segment=segment,
    )
    return top_customers(filtered_df, n=n)


@router.get("/segments", response_model=List[CustomerSegmentItem])
def get_customer_segments():
    """Retrieve precomputed RFM customer segment summary."""
    seg_path = 'outputs/customer_segments.csv'
    if not os.path.exists(seg_path):
        # Return fallback or empty response if not trained yet
        return []

    try:
        df = pd.read_csv(seg_path)
        total_customers = len(df)
        total_rev = df['monetary'].sum() if 'monetary' in df.columns else 1

        grouped = df.groupby('segment_label').agg(
            customer_count=('Customer_ID', 'count'),
            avg_recency_days=('recency', 'mean'),
            avg_frequency=('frequency', 'mean'),
            avg_monetary=('monetary', 'mean'),
            total_revenue=('monetary', 'sum'),
        ).reset_index()

        grouped['pct_of_total'] = ((grouped['customer_count'] / total_customers) * 100).round(2)

        return [
            {
                "segment_label": str(r['segment_label']),
                "customer_count": int(r['customer_count']),
                "avg_recency_days": round(float(r['avg_recency_days']), 1),
                "avg_frequency": round(float(r['avg_frequency']), 1),
                "avg_monetary": round(float(r['avg_monetary']), 2),
                "total_revenue": round(float(r['total_revenue']), 2),
                "pct_of_total": float(r['pct_of_total']),
            }
            for _, r in grouped.iterrows()
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read customer segments: {str(e)}")


@router.get("/rfm", response_model=List[CustomerRFMItem])
def get_customer_rfm():
    """Retrieve individual customer RFM data with PCA coordinates for clustering scatter."""
    seg_path = 'outputs/customer_segments.csv'
    if not os.path.exists(seg_path):
        return []

    try:
        df = pd.read_csv(seg_path)
        items = []
        for _, r in df.iterrows():
            items.append({
                "customer_id": str(r['Customer_ID']),
                "recency": int(r['recency']),
                "frequency": int(r['frequency']),
                "monetary": round(float(r['monetary']), 2),
                "segment_label": str(r.get('segment_label', 'Standard')),
                "pca_x": round(float(r['pca_x']), 3) if 'pca_x' in r and not pd.isna(r['pca_x']) else None,
                "pca_y": round(float(r['pca_y']), 3) if 'pca_y' in r and not pd.isna(r['pca_y']) else None,
            })
        return items
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read RFM points: {str(e)}")
