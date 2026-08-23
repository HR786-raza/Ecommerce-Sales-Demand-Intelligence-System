import os
import logging
from typing import Optional, List, Dict, Any
import pandas as pd
from fastapi import HTTPException
from src.data_loader import load_raw_data
from src.data_cleaning import clean_data, save_cleaned_data
from src.feature_engineering import add_time_features, add_profit_margin

logger = logging.getLogger(__name__)

# Global singletons
_df: Optional[pd.DataFrame] = None
_models: Dict[str, Any] = {}


def load_dataset() -> pd.DataFrame:
    """
    Load cleaned dataset from processed storage or clean raw dataset dynamically.
    """
    global _df
    processed_path = os.getenv('DATA_PROCESSED_PATH', 'data/processed/cleaned_sales.csv')
    raw_path = os.getenv('DATA_RAW_PATH', 'data/raw/ecommerce_sales.csv')

    if os.path.exists(processed_path):
        logger.info(f"Loading cleaned dataset from {processed_path}...")
        df = pd.read_csv(processed_path)
    elif os.path.exists(raw_path):
        logger.info(f"Processed dataset not found. Loading and cleaning raw dataset from {raw_path}...")
        raw_df = load_raw_data(raw_path)
        df = clean_data(raw_df)
        save_cleaned_data(df, processed_path)
    elif os.path.exists('project_files/ecommerce_sales.csv'):
        logger.info("Loading from project_files/ecommerce_sales.csv...")
        raw_df = load_raw_data('project_files/ecommerce_sales.csv')
        df = clean_data(raw_df)
        save_cleaned_data(df, processed_path)
    else:
        logger.warning("No dataset files found in raw, processed, or project_files paths.")
        _df = None
        return pd.DataFrame()

    # Apply base time and profit margin feature enrichments
    df = add_time_features(df)
    df = add_profit_margin(df)
    _df = df
    logger.info(f"✅ Backend dataset initialized with {len(_df)} rows.")
    return _df


def get_df() -> pd.DataFrame:
    """Dependency / getter for in-memory cleaned DataFrame."""
    global _df
    if _df is None or _df.empty:
        load_dataset()
    if _df is None or _df.empty:
        raise HTTPException(
            status_code=503,
            detail="Dataset not loaded. Please ensure data/raw/ecommerce_sales.csv exists."
        )
    return _df


def apply_filters(
    df: pd.DataFrame,
    start: Optional[str] = None,
    end: Optional[str] = None,
    region: Optional[str] = None,
    category: Optional[str] = None,
    sub_category: Optional[str] = None,
    segment: Optional[str] = None,
) -> pd.DataFrame:
    """
    Filter in-memory DataFrame dynamically by active query parameters.
    """
    if df.empty:
        return df

    filtered = df.copy()

    # 1. Date Filter
    if 'Order_Date' in filtered.columns:
        filtered['Order_Date'] = pd.to_datetime(filtered['Order_Date'])
        if start:
            try:
                start_dt = pd.to_datetime(start)
                filtered = filtered[filtered['Order_Date'] >= start_dt]
            except Exception:
                pass
        if end:
            try:
                end_dt = pd.to_datetime(end)
                filtered = filtered[filtered['Order_Date'] <= end_dt]
            except Exception:
                pass

    # 2. Region / City Filter (comma-separated list)
    region_col = 'Region' if 'Region' in filtered.columns else 'City'
    if region and region_col in filtered.columns:
        regions_list = [r.strip().lower() for r in region.split(',') if r.strip()]
        if regions_list:
            filtered = filtered[filtered[region_col].astype(str).str.lower().isin(regions_list)]

    # 3. Category Filter
    if category and 'Category' in filtered.columns:
        cat_list = [c.strip().lower() for c in category.split(',') if c.strip()]
        if cat_list:
            filtered = filtered[filtered['Category'].astype(str).str.lower().isin(cat_list)]

    # 4. Sub-Category Filter
    if sub_category and 'Sub_Category' in filtered.columns:
        sub_list = [s.strip().lower() for s in sub_category.split(',') if s.strip()]
        if sub_list:
            filtered = filtered[filtered['Sub_Category'].astype(str).str.lower().isin(sub_list)]

    # 5. Segment Filter
    segment_col = 'Segment' if 'Segment' in filtered.columns else 'Customer_Type'
    if segment and segment_col in filtered.columns:
        seg_list = [s.strip().lower() for s in segment.split(',') if s.strip()]
        if seg_list:
            filtered = filtered[filtered[segment_col].astype(str).str.lower().isin(seg_list)]

    return filtered
