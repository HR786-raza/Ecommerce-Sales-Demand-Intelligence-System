import pytest
import pandas as pd
import numpy as np
from src.data_loader import normalize_column_names, validate_data
from src.data_cleaning import clean_data, get_cleaning_summary


def test_normalize_column_names():
    raw_dict = {
        'order id': ['O1'],
        'order date': ['2025-01-01'],
        'customer id': ['C1'],
        'category': ['electronics'],
        'sub-category': ['phones'],
        'product name': ['iPhone 15'],
        'sales': [1200.0],
        'quantity': [1],
        'discount': [10.0],
        'profit': [150.0],
    }
    df = pd.DataFrame(raw_dict)
    normalized = normalize_column_names(df)
    assert 'Order_ID' in normalized.columns
    assert 'Order_Date' in normalized.columns
    assert 'Customer_ID' in normalized.columns
    assert 'Sub_Category' in normalized.columns
    assert 'Product' in normalized.columns


def test_clean_data_deduplication():
    df = pd.DataFrame({
        'Order_ID': ['O1', 'O1', 'O2'],
        'Order_Date': ['2025-01-01', '2025-01-01', '2025-01-02'],
        'Customer_ID': ['C1', 'C1', 'C2'],
        'Category': ['Electronics', 'Electronics', 'Fashion'],
        'Sub_Category': ['Phones', 'Phones', 'Shirts'],
        'Product': ['Item A', 'Item A', 'Item B'],
        'Quantity': [1, 1, 2],
        'Discount': [0.1, 0.1, 0.0],
        'Sales': [100.0, 100.0, 50.0],
        'Profit': [10.0, 10.0, 5.0],
    })
    clean = clean_data(df)
    assert len(clean) == 2


def test_date_parsing_and_drop_nat():
    df = pd.DataFrame({
        'Order_ID': ['O1', 'O2', 'O3'],
        'Order_Date': ['2025-01-01', 'invalid_date_xyz', '2025-01-03'],
        'Customer_ID': ['C1', 'C2', 'C3'],
        'Category': ['Electronics', 'Books', 'Home'],
        'Sub_Category': ['Gadgets', 'Fiction', 'Decor'],
        'Product': ['Item 1', 'Item 2', 'Item 3'],
        'Quantity': [1, 1, 1],
        'Discount': [0.0, 0.0, 0.0],
        'Sales': [100.0, 20.0, 50.0],
        'Profit': [10.0, 2.0, 5.0],
    })
    clean = clean_data(df)
    assert len(clean) == 2
    assert pd.api.types.is_datetime64_any_dtype(clean['Order_Date'])


def test_discount_normalization_and_clipping():
    df = pd.DataFrame({
        'Order_ID': ['O1', 'O2', 'O3'],
        'Order_Date': ['2025-01-01', '2025-01-02', '2025-01-03'],
        'Customer_ID': ['C1', 'C2', 'C3'],
        'Category': ['Electronics', 'Books', 'Home'],
        'Sub_Category': ['Gadgets', 'Fiction', 'Decor'],
        'Product': ['Item 1', 'Item 2', 'Item 3'],
        'Quantity': [1, 1, 1],
        'Discount': [15.0, 0.25, 120.0], # 15% -> 0.15, 0.25 -> 0.25, 120% -> clipped to 1.0
        'Sales': [100.0, 20.0, 50.0],
        'Profit': [10.0, 2.0, 5.0],
    })
    clean = clean_data(df)
    assert clean['Discount'].iloc[0] == pytest.approx(0.15)
    assert clean['Discount'].iloc[1] == pytest.approx(0.25)
    assert clean['Discount'].iloc[2] <= 1.0


def test_drop_non_positive_sales_and_qty():
    df = pd.DataFrame({
        'Order_ID': ['O1', 'O2', 'O3', 'O4'],
        'Order_Date': ['2025-01-01', '2025-01-02', '2025-01-03', '2025-01-04'],
        'Customer_ID': ['C1', 'C2', 'C3', 'C4'],
        'Category': ['Electronics', 'Books', 'Home', 'Fashion'],
        'Sub_Category': ['Gadgets', 'Fiction', 'Decor', 'Shoes'],
        'Product': ['Item 1', 'Item 2', 'Item 3', 'Item 4'],
        'Quantity': [1, 0, 2, -1],
        'Discount': [0.0, 0.0, 0.0, 0.0],
        'Sales': [100.0, 20.0, -50.0, 10.0],
        'Profit': [10.0, 2.0, -5.0, 1.0],
    })
    clean = clean_data(df)
    assert len(clean) == 1
    assert clean['Order_ID'].iloc[0] == 'O1'


def test_cleaning_summary():
    raw = pd.DataFrame({
        'Order_ID': ['O1', 'O1'],
        'Order_Date': ['2025-01-01', '2025-01-01'],
        'Customer_ID': ['C1', 'C1'],
        'Category': ['Electronics', 'Electronics'],
        'Sub_Category': ['Phones', 'Phones'],
        'Product': ['Item A', 'Item A'],
        'Quantity': [1, 1],
        'Discount': [0.1, 0.1],
        'Sales': [100.0, 100.0],
        'Profit': [10.0, 10.0],
    })
    clean = clean_data(raw)
    summary = get_cleaning_summary(raw, clean)
    assert summary['rows_before'] == 2
    assert summary['rows_after'] == 1
    assert summary['duplicates_removed'] == 1
