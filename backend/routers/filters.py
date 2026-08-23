from fastapi import APIRouter, Depends
import pandas as pd
from backend.services.data_service import get_df
from backend.schemas.responses import FilterOptionsResponse

router = APIRouter(prefix="/filters", tags=["Filters"])


@router.get("/options", response_model=FilterOptionsResponse)
def get_filter_options(df: pd.DataFrame = Depends(get_df)):
    """Retrieve full dynamic list of available filter options from dataset."""
    years = []
    if 'Order_Date' in df.columns:
        years = sorted([int(y) for y in pd.to_datetime(df['Order_Date']).dt.year.dropna().unique()])

    region_col = 'Region' if 'Region' in df.columns else 'City'
    regions = sorted([str(r) for r in df[region_col].dropna().unique() if str(r) != 'Unknown']) if region_col in df.columns else []

    categories = sorted([str(c) for c in df['Category'].dropna().unique() if str(c) != 'Unknown']) if 'Category' in df.columns else []

    # Map category to sub-categories
    subcategories = {}
    if 'Category' in df.columns and 'Sub_Category' in df.columns:
        for cat in categories:
            subs = sorted([
                str(s)
                for s in df[df['Category'] == cat]['Sub_Category'].dropna().unique()
                if str(s) != 'Unknown'
            ])
            subcategories[cat] = subs

    segment_col = 'Segment' if 'Segment' in df.columns else 'Customer_Type'
    segments = sorted([str(s) for s in df[segment_col].dropna().unique() if str(s) != 'Unknown']) if segment_col in df.columns else []

    prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
    products = []
    if prod_col in df.columns:
        top_prods = df.groupby(prod_col)['Sales'].sum().sort_values(ascending=False).head(200).index
        products = [str(p) for p in top_prods]

    return {
        "years": years,
        "regions": regions,
        "categories": categories,
        "subcategories": subcategories,
        "segments": segments,
        "products": products,
    }
