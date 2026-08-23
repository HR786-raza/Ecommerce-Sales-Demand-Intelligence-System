from typing import Optional
from fastapi import APIRouter, Query, Depends
import pandas as pd
from backend.services.data_service import get_df, apply_filters
from backend.schemas.responses import KPIsResponse
from src.analytics import calculate_kpis

router = APIRouter(tags=["KPIs"])


@router.get("/kpis", response_model=KPIsResponse)
def get_kpis(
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
    result = calculate_kpis(filtered_df)
    return result
