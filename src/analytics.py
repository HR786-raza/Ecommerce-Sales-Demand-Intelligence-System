from typing import Dict, Any, List, Optional
import pandas as pd
import numpy as np


def calculate_kpis(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calculate executive KPI scorecards for the active dataset/filter slice.
    """
    if df.empty:
        return {
            "total_revenue": 0.0,
            "total_profit": 0.0,
            "total_orders": 0,
            "total_customers": 0,
            "units_sold": 0,
            "avg_order_value": 0.0,
            "profit_margin": 0.0,
            "sales_growth_pct": 0.0,
            "growth_direction": "flat",
        }

    total_revenue = float(df['Sales'].sum())
    total_profit = float(df['Profit'].sum())
    total_orders = int(df['Order_ID'].nunique()) if 'Order_ID' in df.columns else len(df)
    total_customers = int(df['Customer_ID'].nunique()) if 'Customer_ID' in df.columns else 0
    units_sold = int(df['Quantity'].sum()) if 'Quantity' in df.columns else 0

    avg_order_value = round(total_revenue / max(total_orders, 1), 2)
    profit_margin = round((total_profit / max(total_revenue, 1e-9)) * 100, 2)

    # Calculate Period Growth
    sales_growth_pct = 0.0
    growth_direction = "flat"

    if 'Order_Date' in df.columns and len(df) > 10:
        dates = pd.to_datetime(df['Order_Date']).sort_values()
        midpoint = dates.iloc[len(dates) // 2]
        first_half_sales = df[df['Order_Date'] < midpoint]['Sales'].sum()
        second_half_sales = df[df['Order_Date'] >= midpoint]['Sales'].sum()

        if first_half_sales > 0:
            sales_growth_pct = float(round(((second_half_sales - first_half_sales) / first_half_sales) * 100, 2))
            growth_direction = "up" if sales_growth_pct > 0 else "down" if sales_growth_pct < 0 else "flat"

    return {
        "total_revenue": round(total_revenue, 2),
        "total_profit": round(total_profit, 2),
        "total_orders": total_orders,
        "total_customers": total_customers,
        "units_sold": units_sold,
        "avg_order_value": avg_order_value,
        "profit_margin": profit_margin,
        "sales_growth_pct": sales_growth_pct,
        "growth_direction": growth_direction,
    }


def sales_by_period(df: pd.DataFrame, period: str = 'M') -> List[Dict[str, Any]]:
    """
    Aggregate sales trend over Daily ('D'), Weekly ('W'), or Monthly ('M') intervals.
    """
    if df.empty or 'Order_Date' not in df.columns:
        return []

    df = df.copy()
    df['Order_Date'] = pd.to_datetime(df['Order_Date'])

    freq_map = {'D': 'D', 'daily': 'D', 'W': 'W-MON', 'weekly': 'W-MON', 'M': 'MS', 'monthly': 'MS'}
    freq = freq_map.get(period, 'MS')

    grouped = df.groupby(pd.Grouper(key='Order_Date', freq=freq)).agg(
        sales=('Sales', 'sum'),
        profit=('Profit', 'sum'),
        orders=('Order_ID', 'nunique') if 'Order_ID' in df.columns else ('Sales', 'count'),
    ).reset_index()

    result = []
    for _, row in grouped.iterrows():
        date_str = row['Order_Date'].strftime('%Y-%m-%d')
        result.append({
            "date": date_str,
            "sales": round(float(row['sales']), 2),
            "profit": round(float(row['profit']), 2),
            "orders": int(row['orders']),
        })

    return result


def sales_by_category(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Aggregate sales metrics by product category."""
    if df.empty or 'Category' not in df.columns:
        return []

    grouped = df.groupby('Category').agg(
        revenue=('Sales', 'sum'),
        profit=('Profit', 'sum'),
        quantity=('Quantity', 'sum'),
    ).reset_index()

    grouped['profit_margin'] = ((grouped['profit'] / grouped['revenue'].replace(0, np.nan)) * 100).fillna(0).round(2)
    grouped = grouped.sort_values(by='revenue', ascending=False)

    return [
        {
            "category": str(r['Category']),
            "revenue": round(float(r['revenue']), 2),
            "profit": round(float(r['profit']), 2),
            "quantity": int(r['quantity']),
            "profit_margin": float(r['profit_margin']),
        }
        for _, r in grouped.iterrows()
    ]


def sales_by_subcategory(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Aggregate sales metrics by product sub-category."""
    if df.empty or 'Sub_Category' not in df.columns:
        return []

    grouped = df.groupby(['Sub_Category', 'Category']).agg(
        revenue=('Sales', 'sum'),
        profit=('Profit', 'sum'),
        quantity=('Quantity', 'sum'),
    ).reset_index()

    grouped['profit_margin'] = ((grouped['profit'] / grouped['revenue'].replace(0, np.nan)) * 100).fillna(0).round(2)
    grouped = grouped.sort_values(by='revenue', ascending=False)

    return [
        {
            "sub_category": str(r['Sub_Category']),
            "category": str(r['Category']),
            "revenue": round(float(r['revenue']), 2),
            "profit": round(float(r['profit']), 2),
            "quantity": int(r['quantity']),
            "profit_margin": float(r['profit_margin']),
        }
        for _, r in grouped.iterrows()
    ]


def sales_by_segment(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Aggregate sales metrics by customer segment."""
    segment_col = 'Segment' if 'Segment' in df.columns else 'Customer_Type'
    if df.empty or segment_col not in df.columns:
        return []

    grouped = df.groupby(segment_col).agg(
        revenue=('Sales', 'sum'),
        profit=('Profit', 'sum'),
        orders=('Order_ID', 'nunique') if 'Order_ID' in df.columns else ('Sales', 'count'),
    ).reset_index()

    grouped['avg_order_value'] = (grouped['revenue'] / grouped['orders'].replace(0, 1)).round(2)
    grouped = grouped.sort_values(by='revenue', ascending=False)

    return [
        {
            "segment": str(r[segment_col]),
            "revenue": round(float(r['revenue']), 2),
            "profit": round(float(r['profit']), 2),
            "orders": int(r['orders']),
            "avg_order_value": float(r['avg_order_value']),
        }
        for _, r in grouped.iterrows()
    ]


def sales_by_region(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Aggregate sales metrics by region/city."""
    region_col = 'Region' if 'Region' in df.columns else 'City'
    if df.empty or region_col not in df.columns:
        return []

    grouped = df.groupby(region_col).agg(
        revenue=('Sales', 'sum'),
        profit=('Profit', 'sum'),
        orders=('Order_ID', 'nunique') if 'Order_ID' in df.columns else ('Sales', 'count'),
        customers=('Customer_ID', 'nunique') if 'Customer_ID' in df.columns else ('Sales', 'count'),
    ).reset_index()

    grouped['profit_margin'] = ((grouped['profit'] / grouped['revenue'].replace(0, np.nan)) * 100).fillna(0).round(2)
    grouped = grouped.sort_values(by='revenue', ascending=False)

    return [
        {
            "region": str(r[region_col]),
            "revenue": round(float(r['revenue']), 2),
            "profit": round(float(r['profit']), 2),
            "orders": int(r['orders']),
            "customers": int(r['customers']),
            "profit_margin": float(r['profit_margin']),
        }
        for _, r in grouped.iterrows()
    ]


def sales_by_state(df: pd.DataFrame, selected_region: Optional[str] = None) -> List[Dict[str, Any]]:
    """Aggregate state-level or city-level drilldown breakdown."""
    if df.empty:
        return []

    state_col = 'City' if 'City' in df.columns else 'Region'
    region_col = 'Region' if 'Region' in df.columns else 'City'

    filtered = df
    if selected_region and selected_region != 'All' and region_col in df.columns:
        filtered = df[df[region_col].str.lower() == selected_region.lower()]

    grouped = filtered.groupby([state_col, region_col]).agg(
        revenue=('Sales', 'sum'),
        profit=('Profit', 'sum'),
        orders=('Order_ID', 'nunique') if 'Order_ID' in filtered.columns else ('Sales', 'count'),
    ).reset_index()

    grouped['profit_margin'] = ((grouped['profit'] / grouped['revenue'].replace(0, np.nan)) * 100).fillna(0).round(2)
    grouped = grouped.sort_values(by='revenue', ascending=False)

    return [
        {
            "state": str(r[state_col]),
            "region": str(r[region_col]),
            "revenue": round(float(r['revenue']), 2),
            "profit": round(float(r['profit']), 2),
            "orders": int(r['orders']),
            "profit_margin": float(r['profit_margin']),
        }
        for _, r in grouped.iterrows()
    ]


def top_products(df: pd.DataFrame, n: int = 10, metric: str = 'Sales') -> List[Dict[str, Any]]:
    """Retrieve top N products ranked by chosen metric."""
    prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
    if df.empty or prod_col not in df.columns:
        return []

    grouped = df.groupby([prod_col, 'Category']).agg(
        revenue=('Sales', 'sum'),
        profit=('Profit', 'sum'),
        quantity=('Quantity', 'sum'),
    ).reset_index()

    grouped['profit_margin'] = ((grouped['profit'] / grouped['revenue'].replace(0, np.nan)) * 100).fillna(0).round(2)

    sort_key = 'revenue' if metric.lower() in ['sales', 'revenue'] else 'profit' if metric.lower() == 'profit' else 'quantity'
    grouped = grouped.sort_values(by=sort_key, ascending=False).head(n)

    return [
        {
            "product_name": str(r[prod_col]),
            "category": str(r['Category']),
            "revenue": round(float(r['revenue']), 2),
            "profit": round(float(r['profit']), 2),
            "quantity": int(r['quantity']),
            "profit_margin": float(r['profit_margin']),
        }
        for _, r in grouped.iterrows()
    ]


def bottom_products(df: pd.DataFrame, n: int = 10, metric: str = 'Profit') -> List[Dict[str, Any]]:
    """Retrieve bottom N products (underperformers/loss makers)."""
    prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
    if df.empty or prod_col not in df.columns:
        return []

    grouped = df.groupby([prod_col, 'Category']).agg(
        revenue=('Sales', 'sum'),
        profit=('Profit', 'sum'),
        quantity=('Quantity', 'sum'),
    ).reset_index()

    grouped['profit_margin'] = ((grouped['profit'] / grouped['revenue'].replace(0, np.nan)) * 100).fillna(0).round(2)
    grouped = grouped.sort_values(by='profit', ascending=True).head(n)

    return [
        {
            "product_name": str(r[prod_col]),
            "category": str(r['Category']),
            "revenue": round(float(r['revenue']), 2),
            "profit": round(float(r['profit']), 2),
            "quantity": int(r['quantity']),
            "profit_margin": float(r['profit_margin']),
        }
        for _, r in grouped.iterrows()
    ]


def product_profitability(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Generate product-level scatter plot coordinate data."""
    prod_col = 'Product' if 'Product' in df.columns else 'Product_ID'
    if df.empty or prod_col not in df.columns:
        return []

    grouped = df.groupby([prod_col, 'Category']).agg(
        sales=('Sales', 'sum'),
        profit=('Profit', 'sum'),
        quantity=('Quantity', 'sum'),
    ).reset_index()

    grouped['profit_margin'] = ((grouped['profit'] / grouped['sales'].replace(0, np.nan)) * 100).fillna(0).round(2)

    return [
        {
            "product_name": str(r[prod_col]),
            "name": str(r[prod_col]),
            "category": str(r['Category']),
            "revenue": round(float(r['sales']), 2),
            "profit": round(float(r['profit']), 2),
            "quantity": int(r['quantity']),
            "profit_margin": float(r['profit_margin']),
        }
        for _, r in grouped.iterrows()
    ]


def customer_metrics(df: pd.DataFrame) -> Dict[str, Any]:
    """Calculate aggregate customer relationship metrics."""
    if df.empty or 'Customer_ID' not in df.columns:
        return {
            "total_customers": 0,
            "new_customers": 0,
            "returning_customers": 0,
            "avg_spend_per_customer": 0.0,
            "avg_order_frequency": 0.0,
            "avg_order_value": 0.0,
        }

    total_customers = int(df['Customer_ID'].nunique())
    total_sales = float(df['Sales'].sum())
    total_orders = int(df['Order_ID'].nunique()) if 'Order_ID' in df.columns else len(df)

    # Segment counts if Customer_Type exists
    new_custs = 0
    ret_custs = 0
    if 'Customer_Type' in df.columns:
        cust_types = df.groupby('Customer_ID')['Customer_Type'].first().value_counts().to_dict()
        new_custs = int(cust_types.get('New', 0))
        ret_custs = int(cust_types.get('Returning', 0))

    if new_custs == 0 and ret_custs == 0:
        cust_order_counts = df.groupby('Customer_ID')['Order_ID'].nunique()
        new_custs = int((cust_order_counts == 1).sum())
        ret_custs = int((cust_order_counts > 1).sum())

    return {
        "total_customers": total_customers,
        "new_customers": new_custs,
        "returning_customers": ret_custs,
        "avg_spend_per_customer": round(total_sales / max(total_customers, 1), 2),
        "avg_order_frequency": round(total_orders / max(total_customers, 1), 2),
        "avg_order_value": round(total_sales / max(total_orders, 1), 2),
    }


def top_customers(df: pd.DataFrame, n: int = 10) -> List[Dict[str, Any]]:
    """Retrieve top N highest grossing customers."""
    if df.empty or 'Customer_ID' not in df.columns:
        return []

    segment_col = 'Segment' if 'Segment' in df.columns else 'Customer_Type'

    grouped = df.groupby('Customer_ID').agg(
        segment=(segment_col, 'first') if segment_col in df.columns else ('Sales', lambda x: 'Standard'),
        total_orders=('Order_ID', 'nunique') if 'Order_ID' in df.columns else ('Sales', 'count'),
        total_revenue=('Sales', 'sum'),
        total_profit=('Profit', 'sum'),
    ).reset_index()

    grouped['avg_order_value'] = (grouped['total_revenue'] / grouped['total_orders'].replace(0, 1)).round(2)
    grouped = grouped.sort_values(by='total_revenue', ascending=False).head(n)

    return [
        {
            "customer_id": str(r['Customer_ID']),
            "segment": str(r['segment']),
            "total_orders": int(r['total_orders']),
            "total_revenue": round(float(r['total_revenue']), 2),
            "total_profit": round(float(r['total_profit']), 2),
            "avg_order_value": float(r['avg_order_value']),
        }
        for _, r in grouped.iterrows()
    ]


def discount_analysis(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Analyze the impact of discount percentage brackets on profitability."""
    if df.empty or 'Discount' not in df.columns:
        return []

    df = df.copy()
    disc_pct = df['Discount'] * 100.0

    bins = [-0.01, 10, 20, 30, 40, 100]
    labels = ['0-10%', '10-20%', '20-30%', '30-40%', '40%+']

    df['discount_band'] = pd.cut(disc_pct, bins=bins, labels=labels, right=False)

    grouped = df.groupby('discount_band', observed=False).agg(
        avg_sales=('Sales', 'mean'),
        avg_profit=('Profit', 'mean'),
        total_revenue=('Sales', 'sum'),
        total_profit=('Profit', 'sum'),
        order_count=('Sales', 'count'),
    ).reset_index()

    grouped['avg_margin'] = ((grouped['total_profit'] / grouped['total_revenue'].replace(0, np.nan)) * 100).fillna(0).round(2)

    return [
        {
            "band": str(r['discount_band']),
            "avg_sales": round(float(r['avg_sales']) if not np.isnan(r['avg_sales']) else 0.0, 2),
            "avg_profit": round(float(r['avg_profit']) if not np.isnan(r['avg_profit']) else 0.0, 2),
            "avg_margin": float(r['avg_margin']),
            "order_count": int(r['order_count']),
            "total_revenue": round(float(r['total_revenue']), 2),
        }
        for _, r in grouped.iterrows()
    ]


def seasonality_analysis(df: pd.DataFrame) -> Dict[str, Any]:
    """Extract multi-granularity seasonal sales patterns."""
    if df.empty or 'Order_Date' not in df.columns:
        return {"monthly": [], "by_dow": [], "quarterly": []}

    df = df.copy()
    df['Order_Date'] = pd.to_datetime(df['Order_Date'])

    # 1. Monthly Pattern (1-12)
    month_names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    df['month'] = df['Order_Date'].dt.month
    monthly_grp = df.groupby('month').agg(
        avg_sales=('Sales', 'mean'),
        total_sales=('Sales', 'sum'),
    ).reindex(range(1, 13)).fillna(0).reset_index()

    monthly = [
        {
            "month": int(r['month']),
            "month_name": month_names[int(r['month']) - 1],
            "avg_sales": round(float(r['avg_sales']), 2),
            "total_sales": round(float(r['total_sales']), 2),
        }
        for _, r in monthly_grp.iterrows()
    ]

    # 2. Day-of-Week Pattern (0=Mon .. 6=Sun)
    day_names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    df['dow'] = df['Order_Date'].dt.dayofweek
    dow_grp = df.groupby('dow').agg(
        avg_sales=('Sales', 'mean'),
        total_sales=('Sales', 'sum'),
    ).reindex(range(0, 7)).fillna(0).reset_index()

    by_dow = [
        {
            "dow": int(r['dow']),
            "day_name": day_names[int(r['dow'])],
            "avg_sales": round(float(r['avg_sales']), 2),
            "total_sales": round(float(r['total_sales']), 2),
        }
        for _, r in dow_grp.iterrows()
    ]

    # 3. Quarterly Pattern (1-4)
    df['quarter'] = df['Order_Date'].dt.quarter
    q_grp = df.groupby('quarter').agg(revenue=('Sales', 'sum')).reindex(range(1, 5)).fillna(0).reset_index()

    quarterly = [
        {
            "quarter": int(r['quarter']),
            "label": f"Q{int(r['quarter'])}",
            "revenue": round(float(r['revenue']), 2),
        }
        for _, r in q_grp.iterrows()
    ]

    return {
        "monthly": monthly,
        "by_dow": by_dow,
        "quarterly": quarterly,
    }
