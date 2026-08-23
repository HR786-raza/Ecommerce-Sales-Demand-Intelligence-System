from typing import List, Optional, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


class BaseResponseModel(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        from_attributes=True,
    )


class KPIsResponse(BaseResponseModel):
    total_revenue: float
    total_profit: float
    total_orders: int
    total_customers: int
    units_sold: int
    avg_order_value: float
    profit_margin: float
    sales_growth_pct: float
    growth_direction: str


class SalesTrendItem(BaseResponseModel):
    date: str
    sales: float
    profit: Optional[float] = None
    orders: Optional[int] = None


class SalesTrendResponse(BaseResponseModel):
    period: str
    data: List[SalesTrendItem]


class CategorySalesItem(BaseResponseModel):
    category: str
    revenue: float
    profit: float
    quantity: int
    profit_margin: float


class SubCategorySalesItem(BaseResponseModel):
    sub_category: str
    category: str
    revenue: float
    profit: float
    quantity: int
    profit_margin: float


class SegmentSalesItem(BaseResponseModel):
    segment: str
    revenue: float
    profit: float
    orders: int
    avg_order_value: float


class ProductItem(BaseResponseModel):
    product_name: str
    category: str
    sub_category: Optional[str] = None
    revenue: float
    profit: float
    quantity: int
    profit_margin: float


class CustomerMetricsResponse(BaseResponseModel):
    total_customers: int
    new_customers: int
    returning_customers: int
    avg_spend_per_customer: float
    avg_order_frequency: float
    avg_order_value: float


class TopCustomerItem(BaseResponseModel):
    customer_id: str
    segment: str
    total_orders: int
    total_revenue: float
    total_profit: float
    avg_order_value: float


class CustomerSegmentItem(BaseResponseModel):
    segment_label: str
    customer_count: int
    avg_recency_days: float
    avg_frequency: float
    avg_monetary: float
    total_revenue: float
    pct_of_total: float


class CustomerRFMItem(BaseResponseModel):
    customer_id: str
    recency: int
    frequency: int
    monetary: float
    segment_label: str
    pca_x: Optional[float] = None
    pca_y: Optional[float] = None


class RegionSummaryItem(BaseResponseModel):
    region: str
    revenue: float
    profit: float
    orders: int
    customers: int
    profit_margin: float


class StateSummaryItem(BaseResponseModel):
    state: str
    region: str
    revenue: float
    profit: float
    orders: int
    profit_margin: float


class ModelComparisonItem(BaseResponseModel):
    model: str
    mae: float
    rmse: float
    r2: float


class ForecastPoint(BaseResponseModel):
    date: str
    predicted_sales: Optional[float] = None
    predicted_quantity: Optional[float] = None
    sales: Optional[float] = None
    quantity: Optional[float] = None


class SalesForecastResponse(BaseResponseModel):
    model_name: str
    mae: float
    rmse: float
    r2: float
    historical: List[Dict[str, Any]]
    forecast: List[Dict[str, Any]]
    model_comparison: List[ModelComparisonItem]
    insufficient_data: Optional[bool] = False


class DemandForecastResponse(BaseResponseModel):
    product_name: str
    mae: Optional[float] = None
    rmse: Optional[float] = None
    historical: List[Dict[str, Any]] = []
    forecast_7d: List[Dict[str, Any]] = []
    forecast_30d: List[Dict[str, Any]] = []
    insufficient_data: Optional[bool] = False


class InventorySummary(BaseResponseModel):
    critical: int
    low_stock: int
    healthy: int
    total: int


class InventoryItem(BaseResponseModel):
    product_name: str
    category: Optional[str] = None
    current_stock: int
    avg_daily_demand: float
    std_daily_demand: Optional[float] = None
    forecast_7d: int
    forecast_30d: int
    safety_stock: int
    reorder_point: int
    status: str
    recommended_qty: int
    lead_time: Optional[int] = 7


class InventoryResponse(BaseResponseModel):
    disclaimer: str
    summary: InventorySummary
    products: List[InventoryItem]


class DiscountBandItem(BaseResponseModel):
    band: str
    avg_sales: float
    avg_profit: float
    avg_margin: float
    order_count: int
    total_revenue: float


class MonthlySeasonalityItem(BaseResponseModel):
    month: int
    month_name: str
    avg_sales: float
    total_sales: float


class DowSeasonalityItem(BaseResponseModel):
    dow: int
    day_name: str
    avg_sales: float
    total_sales: float


class QuarterlySeasonalityItem(BaseResponseModel):
    quarter: int
    label: str
    revenue: float


class SeasonalityResponse(BaseResponseModel):
    monthly: List[MonthlySeasonalityItem]
    by_dow: List[DowSeasonalityItem]
    quarterly: List[QuarterlySeasonalityItem]


class FilterOptionsResponse(BaseResponseModel):
    years: List[int]
    regions: List[str]
    categories: List[str]
    subcategories: Dict[str, List[str]]
    segments: List[str]
    products: List[str]


class HealthResponse(BaseResponseModel):
    status: str
    rows_loaded: int
    models_loaded: List[str]
