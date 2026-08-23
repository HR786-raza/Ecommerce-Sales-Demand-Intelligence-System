import axios from 'axios'
import toast from 'react-hot-toast'
import { useFilterStore, getFilterQueryParams } from '../store/filterStore'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Global Response Interceptor for Error Handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 503) {
        const msg = error.response.data?.detail || error.response.data?.message || 'Data or ML models not loaded. Run train_models.py.'
        toast.error(msg, { id: 'service-503', duration: 4000 })
      } else if (error.response.status === 422) {
        toast.error('Invalid filter parameters supplied.', { id: 'bad-filter-422' })
      }
    } else if (error.request) {
      // Network error / server offline
      // Silent in hooks or managed by error boundary
    }
    return Promise.reject(error)
  }
)

/* =========================================================================
   TYPE DEFINITIONS
   ========================================================================= */

export interface KPIsResponse {
  total_revenue: number
  total_profit: number
  total_orders: number
  total_customers: number
  units_sold: number
  avg_order_value: number
  profit_margin: number
  sales_growth_pct: number
  growth_direction: 'up' | 'down' | 'flat'
}

export interface SalesTrendItem {
  date: string
  sales: number
  profit?: number
  orders?: number
}

export interface SalesTrendResponse {
  period: 'daily' | 'weekly' | 'monthly' | 'D' | 'W' | 'M'
  data: SalesTrendItem[]
}

export interface CategorySalesItem {
  category: string
  revenue: number
  profit: number
  quantity: number
  profit_margin: number
}

export interface SubCategorySalesItem {
  sub_category: string
  category: string
  revenue: number
  profit: number
  quantity: number
  profit_margin: number
}

export interface SegmentSalesItem {
  segment: string
  revenue: number
  profit: number
  orders: number
  avg_order_value: number
}

export interface ProductItem {
  product_name: string
  category: string
  sub_category?: string
  revenue: number
  profit: number
  quantity: number
  profit_margin: number
}

export interface CustomerMetricsResponse {
  total_customers: number
  new_customers: number
  returning_customers: number
  avg_spend_per_customer: number
  avg_order_frequency: number
  avg_order_value: number
}

export interface TopCustomerItem {
  customer_id: string
  customer_name?: string
  segment: string
  total_orders: number
  total_revenue: number
  total_profit: number
  avg_order_value: number
}

export interface CustomerSegmentItem {
  segment_label: string
  customer_count: number
  avg_recency_days: number
  avg_frequency: number
  avg_monetary: number
  total_revenue: number
  pct_of_total: number
}

export interface CustomerRFMItem {
  customer_id: string
  recency: number
  frequency: number
  monetary: number
  segment_label: string
  pca_x?: number
  pca_y?: number
}

export interface RegionSummaryItem {
  region: string
  revenue: number
  profit: number
  orders: number
  customers: number
  profit_margin: number
}

export interface StateSummaryItem {
  state: string
  region: string
  revenue: number
  profit: number
  orders: number
  profit_margin: number
}

export interface ModelComparisonItem {
  model: string
  mae: number
  rmse: number
  r2: number
}

export interface SalesForecastResponse {
  model_name: string
  mae: number
  rmse: number
  r2: number
  historical: { date: string; sales: number }[]
  forecast: { date: string; predicted_sales: number }[]
  model_comparison: ModelComparisonItem[]
  insufficient_data?: boolean
}

export interface DemandForecastResponse {
  product_name: string
  mae?: number
  rmse?: number
  historical: { date: string; quantity: number }[]
  forecast_7d: { date: string; predicted_quantity: number }[]
  forecast_30d: { date: string; predicted_quantity: number }[]
  insufficient_data?: boolean
}

export interface InventoryItem {
  product_name: string
  category?: string
  current_stock: number
  avg_daily_demand: number
  std_daily_demand?: number
  forecast_7d: number
  forecast_30d: number
  safety_stock: number
  reorder_point: number
  status: 'Critical' | 'Low Stock' | 'Healthy'
  recommended_qty: number
  lead_time?: number
}

export interface InventoryResponse {
  disclaimer: string
  summary: {
    critical: number
    low_stock: number
    healthy: number
    total: number
  }
  products: InventoryItem[]
}

export interface DiscountBandItem {
  band: string
  avg_sales: number
  avg_profit: number
  avg_margin: number
  order_count: number
  total_revenue: number
}

export interface SeasonalityResponse {
  monthly: { month: number; month_name: string; avg_sales: number; total_sales: number }[]
  by_dow: { dow: number; day_name: string; avg_sales: number; total_sales: number }[]
  quarterly: { quarter: number; label: string; revenue: number }[]
}

export interface FilterOptionsResponse {
  years: number[]
  regions: string[]
  categories: string[]
  subcategories: Record<string, string[]>
  segments: string[]
  products: string[]
}

/* =========================================================================
   API FETCH FUNCTIONS
   ========================================================================= */

function buildParams(extraParams?: Record<string, any>) {
  const currentFilters = useFilterStore.getState()
  const globalParams = getFilterQueryParams(currentFilters)
  return { ...globalParams, ...extraParams }
}

export async function fetchKPIs(): Promise<KPIsResponse> {
  const { data } = await apiClient.get<KPIsResponse>('/api/kpis', { params: buildParams() })
  return data
}

export async function fetchSalesTrend(period: string = 'monthly'): Promise<SalesTrendResponse> {
  const { data } = await apiClient.get<SalesTrendResponse>('/api/sales/trend', {
    params: buildParams({ period }),
  })
  return data
}

export async function fetchSalesByCategory(): Promise<CategorySalesItem[]> {
  const { data } = await apiClient.get<CategorySalesItem[]>('/api/sales/by-category', {
    params: buildParams(),
  })
  return data
}

export async function fetchSalesBySubCategory(): Promise<SubCategorySalesItem[]> {
  const { data } = await apiClient.get<SubCategorySalesItem[]>('/api/sales/by-subcategory', {
    params: buildParams(),
  })
  return data
}

export async function fetchSalesBySegment(): Promise<SegmentSalesItem[]> {
  const { data } = await apiClient.get<SegmentSalesItem[]>('/api/sales/by-segment', {
    params: buildParams(),
  })
  return data
}

export async function fetchTopProducts(n: number = 10, metric: string = 'Sales'): Promise<ProductItem[]> {
  const { data } = await apiClient.get<ProductItem[]>('/api/products/top', {
    params: buildParams({ n, metric }),
  })
  return data
}

export async function fetchBottomProducts(n: number = 10, metric: string = 'Sales'): Promise<ProductItem[]> {
  const { data } = await apiClient.get<ProductItem[]>('/api/products/bottom', {
    params: buildParams({ n, metric }),
  })
  return data
}

export async function fetchProductProfitability(): Promise<ProductItem[]> {
  const { data } = await apiClient.get<ProductItem[]>('/api/products/profitability', {
    params: buildParams(),
  })
  return data
}

export async function fetchCustomerMetrics(): Promise<CustomerMetricsResponse> {
  const { data } = await apiClient.get<CustomerMetricsResponse>('/api/customers/metrics', {
    params: buildParams(),
  })
  return data
}

export async function fetchTopCustomers(n: number = 10): Promise<TopCustomerItem[]> {
  const { data } = await apiClient.get<TopCustomerItem[]>('/api/customers/top', {
    params: buildParams({ n }),
  })
  return data
}

export async function fetchCustomerSegments(): Promise<CustomerSegmentItem[]> {
  const { data } = await apiClient.get<CustomerSegmentItem[]>('/api/customers/segments')
  return data
}

export async function fetchCustomerRFM(): Promise<CustomerRFMItem[]> {
  const { data } = await apiClient.get<CustomerRFMItem[]>('/api/customers/rfm')
  return data
}

export async function fetchRegionSummary(): Promise<RegionSummaryItem[]> {
  const { data } = await apiClient.get<RegionSummaryItem[]>('/api/regions/summary', {
    params: buildParams(),
  })
  return data
}

export async function fetchStateData(region?: string): Promise<StateSummaryItem[]> {
  const { data } = await apiClient.get<StateSummaryItem[]>('/api/regions/states', {
    params: buildParams(region ? { selected_region: region } : {}),
  })
  return data
}

export async function fetchForecastSales(days: number = 30): Promise<SalesForecastResponse> {
  const { data } = await apiClient.get<SalesForecastResponse>('/api/forecast/sales', {
    params: { days },
  })
  return data
}

export async function fetchForecastProductsList(): Promise<string[]> {
  const { data } = await apiClient.get<string[]>('/api/forecast/products-list')
  return data
}

export async function fetchForecastDemand(product: string, days: number = 30): Promise<DemandForecastResponse> {
  const { data } = await apiClient.get<DemandForecastResponse>('/api/forecast/demand', {
    params: { product, days },
  })
  return data
}

export async function fetchInventorySummary(): Promise<InventoryResponse['summary']> {
  const { data } = await apiClient.get<InventoryResponse['summary']>('/api/inventory/summary')
  return data
}

export async function fetchInventoryTable(leadTime: number = 7): Promise<InventoryResponse> {
  const { data } = await apiClient.get<InventoryResponse>('/api/inventory/table', {
    params: { lead_time: leadTime },
  })
  return data
}

export async function fetchDiscountAnalysis(): Promise<DiscountBandItem[]> {
  const { data } = await apiClient.get<DiscountBandItem[]>('/api/discount/analysis', {
    params: buildParams(),
  })
  return data
}

export async function fetchSeasonality(): Promise<SeasonalityResponse> {
  const { data } = await apiClient.get<SeasonalityResponse>('/api/seasonality', {
    params: buildParams(),
  })
  return data
}

export async function fetchFilterOptions(): Promise<FilterOptionsResponse> {
  const { data } = await apiClient.get<FilterOptionsResponse>('/api/filters/options')
  return data
}
