from typing import Optional, List
from fastapi import APIRouter, Query, Depends
import pandas as pd
from backend.services.data_service import get_df, apply_filters
from backend.schemas.responses import DiscountBandItem
from src.analytics import discount_analysis

router = APIRouter(prefix="/discount", tags=["Discounts"])


@router.get("/analysis", response_model=List[DiscountBandItem])
def get_discount_analysis(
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
    return discount_analysis(filtered_df)
