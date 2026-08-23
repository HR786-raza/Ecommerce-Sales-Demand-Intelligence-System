import os
from typing import Dict, Any
import pandas as pd
import numpy as np
from src.data_loader import normalize_column_names


def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Execute full data cleaning pipeline on ecommerce dataset:
    - Deduplication
    - Datetime parsing and invalid date removal
    - Text trimming, normalization, and title-casing
    - Discount standardization to [0.0, 1.0] decimal fraction
    - Strategic null imputation
    - Non-positive value trimming
    """
    df = df.copy()
    df = normalize_column_names(df)

    # 1. Deduplicate
    df = df.drop_duplicates()

    # 2. Date Parsing
    if 'Order_Date' in df.columns:
        df['Order_Date'] = pd.to_datetime(df['Order_Date'], errors='coerce')
        df = df.dropna(subset=['Order_Date'])

    if 'Ship_Date' in df.columns:
        df['Ship_Date'] = pd.to_datetime(df['Ship_Date'], errors='coerce')

    # 3. String Trimming and Title-Casing
    string_cols = [
        'Category',
        'Sub_Category',
        'Product',
        'City',
        'Region',
        'State',
        'Segment',
        'Customer_Type',
        'Gender',
        'Payment_Method',
        'Shipping_Mode',
        'Returned',
    ]

    def _clean_str(val: Any) -> str:
        if pd.isna(val):
            return 'Unknown'
        s = str(val).strip()
        if s.lower() in ['nan', 'none', 'null', '<na>', '', 'unknown', 'n/a']:
            return 'Unknown'
        return s.title()

    for col in string_cols:
        if col in df.columns:
            df[col] = [_clean_str(x) for x in df[col]]

    # 4. Standardize Discount
    if 'Discount' in df.columns:
        df['Discount'] = pd.to_numeric(df['Discount'], errors='coerce').fillna(0.0)
        df['Discount'] = df['Discount'].apply(lambda d: float(d) / 100.0 if float(d) > 1.0 else float(d))
        df['Discount'] = df['Discount'].clip(lower=0.0, upper=1.0)

    # 5. Impute & Filter Quantity
    if 'Quantity' in df.columns:
        df['Quantity'] = pd.to_numeric(df['Quantity'], errors='coerce').fillna(1)
        df = df[df['Quantity'] > 0]
        df['Quantity'] = df['Quantity'].astype(int)

    # 6. Impute & Filter Sales
    if 'Sales' in df.columns:
        df['Sales'] = pd.to_numeric(df['Sales'], errors='coerce')
        # If Sales is missing, try computing from Unit_Price * Quantity * (1 - Discount)
        if df['Sales'].isna().any() and 'Unit_Price' in df.columns:
            computed_sales = df['Unit_Price'] * df['Quantity'] * (1 - df['Discount'])
            df['Sales'] = df['Sales'].fillna(computed_sales)
        
        # Median fallback if still missing
        if df['Sales'].isna().any():
            median_sales = df['Sales'].median()
            df['Sales'] = df['Sales'].fillna(median_sales if not np.isnan(median_sales) else 10.0)
        
        df = df[df['Sales'] > 0]

    # 7. Impute Profit
    if 'Profit' in df.columns:
        df['Profit'] = pd.to_numeric(df['Profit'], errors='coerce').fillna(0.0)

    # 8. Sort Chronologically & Reset Index
    if 'Order_Date' in df.columns:
        df = df.sort_values(by='Order_Date')

    df = df.reset_index(drop=True)
    return df


def get_cleaning_summary(raw_df: pd.DataFrame, clean_df: pd.DataFrame) -> Dict[str, Any]:
    """Generate detailed audit metrics of the cleaning pipeline."""
    rows_removed = len(raw_df) - len(clean_df)
    return {
        "rows_before": len(raw_df),
        "rows_after": len(clean_df),
        "rows_removed": rows_removed,
        "duplicates_removed": int(raw_df.duplicated().sum()),
        "pct_retained": round((len(clean_df) / max(len(raw_df), 1)) * 100, 2),
        "columns_processed": list(clean_df.columns),
    }


def save_cleaned_data(df: pd.DataFrame, path: str = 'data/processed/cleaned_sales.csv') -> None:
    """Save cleaned DataFrame to processed data directory."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    df.to_csv(path, index=False)
