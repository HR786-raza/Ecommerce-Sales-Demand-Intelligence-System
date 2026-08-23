from typing import Optional, List
from fastapi import APIRouter, Query, Depends
import pandas as pd
from backend.services.data_service import get_df, apply_filters
from backend.schemas.responses import (
    SalesTrendResponse,
    CategorySalesItem,
    SubCategorySalesItem,
    SegmentSalesItem,
)
from src.analytics import (
    sales_by_period,
    sales_by_category,
    sales_by_subcategory,
    sales_by_segment,
)

router = APIRouter(prefix="/sales", tags=["Sales"])


@router.get("/trend", response_model=SalesTrendResponse)
def get_sales_trend(
    period: str = Query("monthly", pattern="^(daily|weekly|monthly|D|W|M)$"),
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
    trend_data = sales_by_period(filtered_df, period=period)
    return {"period": period, "data": trend_data}


@router.get("/by-category", response_model=List[CategorySalesItem])
def get_sales_by_category(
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
    return sales_by_category(filtered_df)


@router.get("/by-subcategory", response_model=List[SubCategorySalesItem])
def get_sales_by_subcategory(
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
    return sales_by_subcategory(filtered_df)


@router.get("/by-segment", response_model=List[SegmentSalesItem])
def get_sales_by_segment(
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
    return sales_by_segment(filtered_df)
