from typing import Optional, List
from fastapi import APIRouter, Query, Depends
import pandas as pd
from backend.services.data_service import get_df, apply_filters
from backend.schemas.responses import RegionSummaryItem, StateSummaryItem
from src.analytics import sales_by_region, sales_by_state

router = APIRouter(prefix="/regions", tags=["Regions"])


@router.get("/summary", response_model=List[RegionSummaryItem])
def get_region_summary(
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
    return sales_by_region(filtered_df)


@router.get("/states", response_model=List[StateSummaryItem])
def get_state_summary(
    selected_region: Optional[str] = Query(None),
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
    return sales_by_state(filtered_df, selected_region=selected_region)
