import os
from typing import Dict, Any, List
import pandas as pd
import numpy as np


REQUIRED_COLUMNS = [
    'Order_ID',
    'Order_Date',
    'Customer_ID',
    'Category',
    'Sub_Category',
    'Product',
    'Quantity',
    'Discount',
    'Sales',
    'Profit',
]

COLUMN_MAPPINGS = {
    'order id': 'Order_ID',
    'order_id': 'Order_ID',
    'order date': 'Order_Date',
    'order_date': 'Order_Date',
    'ship date': 'Ship_Date',
    'ship_date': 'Ship_Date',
    'customer id': 'Customer_ID',
    'customer_id': 'Customer_ID',
    'customer name': 'Customer_Name',
    'customer_name': 'Customer_Name',
    'product id': 'Product_ID',
    'product_id': 'Product_ID',
    'product name': 'Product',
    'product': 'Product',
    'category': 'Category',
    'sub-category': 'Sub_Category',
    'sub_category': 'Sub_Category',
    'sub category': 'Sub_Category',
    'region': 'Region',
    'city': 'City',
    'state': 'State',
    'segment': 'Segment',
    'customer type': 'Customer_Type',
    'customer_type': 'Customer_Type',
    'sales': 'Sales',
    'quantity': 'Quantity',
    'discount': 'Discount',
    'profit': 'Profit',
    'unit price': 'Unit_Price',
    'unit_price': 'Unit_Price',
    'payment method': 'Payment_Method',
    'payment_method': 'Payment_Method',
    'shipping mode': 'Shipping_Mode',
    'shipping_mode': 'Shipping_Mode',
    'rating': 'Rating',
    'delivery days': 'Delivery_Days',
    'delivery_days': 'Delivery_Days',
    'returned': 'Returned',
    'review': 'Review',
}


def normalize_column_names(df: pd.DataFrame) -> pd.DataFrame:
    """Standardize column names to snake_case / PascalCase conventions used across the system."""
    new_cols = {}
    for col in df.columns:
        clean_col = col.strip().lower()
        new_cols[col] = COLUMN_MAPPINGS.get(clean_col, col.strip().replace(' ', '_'))
    df = df.rename(columns=new_cols)

    # If Region is missing but City exists, use City as Region or Vice-Versa
    if 'Region' not in df.columns and 'City' in df.columns:
        df['Region'] = df['City']
    elif 'City' not in df.columns and 'Region' in df.columns:
        df['City'] = df['Region']

    # If Segment is missing but Customer_Type exists, map Customer_Type to Segment
    if 'Segment' not in df.columns and 'Customer_Type' in df.columns:
        df['Segment'] = df['Customer_Type']
    elif 'Customer_Type' not in df.columns and 'Segment' in df.columns:
        df['Customer_Type'] = df['Segment']

    return df


def load_raw_data(filepath: str) -> pd.DataFrame:
    """
    Load raw ecommerce dataset from CSV with validation and date parsing.
    """
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Dataset file not found at: {filepath}")

    df = pd.read_csv(filepath)
    df = normalize_column_names(df)

    # Validate essential columns
    missing_cols = [c for c in REQUIRED_COLUMNS if c not in df.columns]
    if missing_cols:
        raise ValueError(f"Dataset is missing required columns: {missing_cols}")

    return df


def validate_data(df: pd.DataFrame) -> Dict[str, Any]:
    """Validate data integrity and return summary issues."""
    issues: List[str] = []
    
    for col in REQUIRED_COLUMNS:
        if col not in df.columns:
            issues.append(f"Missing required column: {col}")

    if 'Sales' in df.columns and (df['Sales'] <= 0).any():
        issues.append(f"Found {(df['Sales'] <= 0).sum()} non-positive sales records.")

    if 'Quantity' in df.columns and (df['Quantity'] <= 0).any():
        issues.append(f"Found {(df['Quantity'] <= 0).sum()} non-positive quantity records.")

    if 'Discount' in df.columns and ((df['Discount'] < 0) | (df['Discount'] > 100)).any():
        issues.append("Found discount values outside expected [0, 100] or [0, 1] range.")

    return {
        "passed": len(issues) == 0,
        "issues": issues,
        "row_count": len(df),
        "col_count": len(df.columns),
    }


def get_data_info(df: pd.DataFrame) -> Dict[str, Any]:
    """Extract general summary statistics and metadata from DataFrame."""
    date_col = 'Order_Date' if 'Order_Date' in df.columns else 'Order Date'
    date_min = str(df[date_col].min()) if date_col in df.columns else None
    date_max = str(df[date_col].max()) if date_col in df.columns else None

    return {
        "total_rows": len(df),
        "total_cols": len(df.columns),
        "date_range": {"min": date_min, "max": date_max},
        "missing_per_col": df.isna().sum().to_dict(),
        "duplicate_count": int(df.duplicated().sum()),
        "columns": list(df.columns),
    }
