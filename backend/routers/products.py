from typing import Optional, List
from fastapi import APIRouter, Query, Depends
import pandas as pd
from backend.services.data_service import get_df, apply_filters
from backend.schemas.responses import ProductItem
from src.analytics import top_products, bottom_products, product_profitability

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("/top", response_model=List[ProductItem])
def get_top_products(
    n: int = Query(10, ge=1, le=100),
    metric: str = Query("Sales"),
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
    return top_products(filtered_df, n=n, metric=metric)


@router.get("/bottom", response_model=List[ProductItem])
def get_bottom_products(
    n: int = Query(10, ge=1, le=100),
    metric: str = Query("Profit"),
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
    return bottom_products(filtered_df, n=n, metric=metric)


@router.get("/profitability", response_model=List[ProductItem])
def get_product_profitability(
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
    return product_profitability(filtered_df)
