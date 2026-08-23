# architecture.md — System Architecture
## E-Commerce Sales & Demand Intelligence System

---

## Architectural Pattern

**Decoupled SPA + REST API**

The system is split into two independently runnable services:

- **Frontend** — React 18 SPA (Vite). Runs on port 5173 in dev, served as static files in production.
- **Backend** — FastAPI Python service. Runs on port 8000. Exposes all data, ML results, and analytics via REST endpoints.

Neither service depends on the other to start. The frontend gracefully handles API unavailability with loading and error states.

---

## High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        BROWSER / DEVICE                          │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    REACT SPA (Vite)                      │   │
│  │                                                          │   │
│  │  ┌────────────┐   ┌─────────────┐   ┌───────────────┐  │   │
│  │  │   Router   │   │   Zustand   │   │ TanStack Query│  │   │
│  │  │  (pages)   │   │   (state)   │   │  (API cache)  │  │   │
│  │  └────────────┘   └─────────────┘   └───────┬───────┘  │   │
│  │                                             │ Axios     │   │
│  └─────────────────────────────────────────────┼──────────┘   │
│                                                │               │
└────────────────────────────────────────────────┼───────────────┘
                                                 │ HTTP/JSON
                                    ┌────────────▼────────────┐
                                    │     FASTAPI BACKEND      │
                                    │                          │
                                    │  Routers → Services      │
                                    │  Pydantic validation     │
                                    │  CORS middleware         │
                                    └────────────┬────────────┘
                                                 │ calls
                                    ┌────────────▼────────────┐
                                    │    SRC/ DATA SCIENCE     │
                                    │                          │
                                    │  data_loader.py          │
                                    │  data_cleaning.py        │
                                    │  feature_engineering.py  │
                                    │  analytics.py            │
                                    │  forecasting.py          │
                                    │  segmentation.py         │
                                    │  inventory.py            │
                                    └────────────┬────────────┘
                                                 │
                              ┌──────────────────┼──────────────┐
                              │                  │              │
                    ┌─────────▼──────┐  ┌────────▼──────┐  ┌───▼──────┐
                    │  data/         │  │  models/      │  │ outputs/ │
                    │  raw/ + proc/  │  │  *.pkl        │  │ *.csv    │
                    └────────────────┘  └───────────────┘  └──────────┘
```

---

## Layer Breakdown

### Layer 1 — Frontend (React SPA)

**Responsibility:** UI rendering, user interaction, responsive layout, theme management, filter state.

```
frontend/src/
├── pages/              ← One component per dashboard page
├── components/
│   ├── ui/             ← KPICard, Badge, EmptyState, Skeleton, Button
│   ├── layout/         ← AppShell, Sidebar, TopBar, MobileNav, FilterPanel
│   └── charts/         ← WrappedLineChart, WrappedBarChart, ScatterPlot, DonutChart
├── store/
│   ├── filterStore.ts  ← date range, region, category, segment, product
│   └── themeStore.ts   ← 'dark' | 'light', persisted to localStorage
├── hooks/              ← useKPIs, useSales, useProducts, useForecast, etc.
├── api/
│   └── client.ts       ← Axios instance + typed API functions
├── utils/
│   ├── format.ts       ← formatCurrency, formatPct, formatNumber, formatDelta
│   └── colors.ts       ← PALETTE_CATEGORY, PALETTE_SEGMENT, PALETTE_STATUS
└── styles/
    ├── globals.css     ← @import fonts, CSS custom properties, keyframes
    └── themes.css      ← :root[data-theme="dark"] and :root[data-theme="light"]
```

**Data flow in frontend:**

```
User changes filter
      ↓
filterStore.ts updated (Zustand)
      ↓
All hooks that subscribe to filterStore auto-refetch via TanStack Query
      ↓
Page components re-render with new data
      ↓
Charts/tables update (Recharts + Framer Motion transition)
```

**Responsive layout engine:**

```
Mobile  (<640px):   Stack layout + Bottom tab bar (5 items) + Drawer overflow
Tablet  (640-1024): Collapsible icon sidebar + 2-col grid
Desktop (1024px+):  Fixed 260px sidebar + up to 4-col KPI grid + side-by-side charts
```

---

### Layer 2 — FastAPI Backend

**Responsibility:** Data loading, analytics computation, ML inference, response serialization.

```
backend/
├── main.py              ← FastAPI app, CORS, mount routers, startup event
├── routers/
│   ├── kpis.py          ← GET /api/kpis
│   ├── sales.py         ← GET /api/sales/trend, /by-category, /by-segment
│   ├── products.py      ← GET /api/products/top, /bottom, /profitability
│   ├── customers.py     ← GET /api/customers/metrics, /top, /segments
│   ├── regions.py       ← GET /api/regions/summary, /states
│   ├── forecast.py      ← GET /api/forecast/sales, /demand
│   ├── inventory.py     ← GET /api/inventory/summary, /table
│   ├── discount.py      ← GET /api/discount/analysis
│   ├── seasonality.py   ← GET /api/seasonality
│   └── filters.py       ← GET /api/filters/options
├── services/            ← Pure Python: calls src/ modules, returns Pydantic models
│   ├── data_service.py  ← Loads + caches cleaned DataFrame (module-level singleton)
│   └── *.py             ← One service per domain
└── schemas/
    └── responses.py     ← All Pydantic response models (typed JSON contracts)
```

**Startup sequence (`backend/main.py`):**

```python
@app.on_event("startup")
async def startup():
    # 1. Load cleaned CSV into memory (module-level DataFrame)
    # 2. Load all .pkl models from models/
    # 3. If models missing → log warning, endpoints return 503 with message
    # 4. Log: "Backend ready. X rows loaded. Models: [list]"
```

**Request lifecycle:**

```
GET /api/kpis?region=East&category=Technology&start=2022-01-01&end=2022-12-31
      ↓
Router: parse + validate query params (Pydantic)
      ↓
Service: filter in-memory DataFrame by params → call analytics.calculate_kpis(df_filtered)
      ↓
Return Pydantic response model → FastAPI serializes to JSON
      ↓
Frontend receives typed JSON, TanStack Query caches for 30s
```

---

### Layer 3 — Data Science Modules (src/)

**Responsibility:** All data transformation, feature engineering, ML training, and analytics logic. Framework-agnostic Python — no FastAPI or React dependencies.

```
src/
├── data_loader.py          ← load_raw_data(), validate_data(), get_data_info()
├── data_cleaning.py        ← clean_data(), get_cleaning_summary(), save_cleaned_data()
├── feature_engineering.py  ← add_time_features(), add_lag_features(),
│                              add_rolling_features(), compute_rfm(),
│                              create_daily_sales(), add_profit_margin()
├── analytics.py            ← calculate_kpis(), sales_by_period(),
│                              sales_by_category(), top_products(),
│                              customer_metrics(), discount_analysis(),
│                              seasonality_analysis(), ...
├── forecasting.py          ← prepare_features(), time_based_split(),
│                              train_models(), select_best_model(),
│                              generate_forecast(), save_models()
├── segmentation.py         ← compute_rfm(), scale_rfm(), find_optimal_k(),
│                              fit_kmeans(), assign_segment_labels(),
│                              get_segment_summary(), run_segmentation()
└── inventory.py            ← simulate_current_stock(), compute_safety_stock(),
                               compute_reorder_point(), classify_stock_status(),
                               generate_inventory_report()
```

---

### Layer 4 — Data & Models

```
data/
  raw/ecommerce_sales.csv         ← Immutable source. Never overwritten.
  processed/cleaned_sales.csv     ← Output of data_cleaning.py

models/
  sales_forecasting_model.pkl     ← Best model from train_models.py
  demand_forecasting_model.pkl    ← Per-product demand model (or global)
  scaler.pkl                      ← StandardScaler for RFM segmentation
  segmentation_model.pkl          ← KMeans model

outputs/
  sales_forecast.csv
  demand_forecast.csv
  customer_segments.csv
  inventory_recommendations.csv
```

---

## Complete API Contract

All endpoints accept filter query params unless noted. All return `application/json`.

### Filter Parameters (shared across all endpoints)

| Param | Type | Default | Example |
|---|---|---|---|
| `start` | `date` | min date in dataset | `2022-01-01` |
| `end` | `date` | max date in dataset | `2022-12-31` |
| `region` | `str[]` | all | `East,West` |
| `category` | `str[]` | all | `Technology` |
| `sub_category` | `str[]` | all | `Phones` |
| `segment` | `str[]` | all | `Consumer` |

### KPIs

```
GET /api/kpis

Response:
{
  "total_revenue": 2297200.86,
  "total_profit": 286397.02,
  "total_orders": 5420,
  "total_customers": 1850,
  "units_sold": 14250,
  "avg_order_value": 423.84,
  "profit_margin": 12.47,
  "sales_growth_pct": 8.32,
  "growth_direction": "up"
}
```

### Sales Trend

```
GET /api/sales/trend?period=monthly

Response:
{
  "period": "monthly",
  "data": [
    { "date": "2022-01", "sales": 98420.5, "profit": 12100.3, "orders": 210 },
    ...
  ]
}
```

### Top/Bottom Products

```
GET /api/products/top?n=10&metric=revenue

Response:
{
  "metric": "revenue",
  "products": [
    {
      "product_name": "Canon imageCLASS 2200",
      "category": "Technology",
      "sub_category": "Copiers",
      "revenue": 61599.82,
      "profit": 17899.1,
      "quantity": 20,
      "profit_margin": 29.06
    }, ...
  ]
}
```

### Forecast

```
GET /api/forecast/sales?days=30

Response:
{
  "model_name": "GradientBoosting",
  "mae": 1102.4,
  "rmse": 1240.8,
  "r2": 0.87,
  "historical": [
    { "date": "2023-11-01", "sales": 9420.0 }, ...
  ],
  "forecast": [
    { "date": "2024-01-01", "predicted_sales": 8820.0 }, ...
  ],
  "model_comparison": [
    { "model": "Baseline",           "mae": 3200, "rmse": 3800, "r2": 0.52 },
    { "model": "LinearRegression",   "mae": 2100, "rmse": 2400, "r2": 0.71 },
    { "model": "RandomForest",       "mae": 1300, "rmse": 1500, "r2": 0.83 },
    { "model": "GradientBoosting",   "mae": 1102, "rmse": 1241, "r2": 0.87 }
  ]
}
```

### Inventory

```
GET /api/inventory/table

Response:
{
  "disclaimer": "Inventory levels are SIMULATED based on historical demand. Not real stock data.",
  "summary": { "critical": 5, "low_stock": 8, "healthy": 42 },
  "products": [
    {
      "product_name": "USB Cable",
      "current_stock": 35,
      "avg_daily_demand": 4.2,
      "forecast_7d": 30,
      "forecast_30d": 127,
      "safety_stock": 20,
      "reorder_point": 50,
      "status": "Critical",
      "recommended_qty": 112
    }, ...
  ]
}
```

---

## Caching Strategy

| Layer | Cache Mechanism | TTL |
|---|---|---|
| Backend DataFrame | Python module-level singleton (loaded on startup) | Process lifetime |
| Backend ML models | Module-level dict (loaded on startup) | Process lifetime |
| Backend endpoints | No HTTP cache (data is filtered dynamically) | — |
| Frontend API calls | TanStack Query `staleTime: 30_000` (30s) | 30 seconds |
| Frontend filter results | TanStack Query (keyed by filter params) | 30 seconds |
| Theme preference | `localStorage` via Zustand persist | Browser session |
| Filter state | Zustand in-memory | Page session |

---

## Error Handling Matrix

| Scenario | Backend response | Frontend behavior |
|---|---|---|
| CSV file missing | `503 Service Unavailable` | Full-page error with setup instructions |
| Model files missing | `503` with `"models_missing": true` | Section shows "Run `train_models.py` first" |
| Filter returns 0 rows | `200` with empty arrays | Empty state component per section |
| Invalid date param | `422 Unprocessable Entity` | Toast: "Invalid date range" |
| Product not found | `404` | Dropdown shows no results message |
| Insufficient data (forecast) | `200` with `"insufficient_data": true` | Forecast section shows data requirement note |
| Network error | — | TanStack Query retry × 3, then error boundary |
| Zero division (margin) | Handled in Python: return `0` | Displays `0.0%` |

---

## ML Pipeline Architecture

### Sales Forecasting Pipeline

```
cleaned_sales.csv
      ↓
create_daily_sales()   → date, total_sales, total_profit, total_qty, order_count
      ↓
add_time_features()    → year, month, week, dow, quarter, is_weekend
add_lag_features()     → lag_1, lag_7, lag_14, lag_30      [NO LEAKAGE]
add_rolling_features() → rolling_mean_7, _14, _30           [NO LEAKAGE]
      ↓
Drop NaN rows (first 30 rows lost to lag window)
      ↓
time_based_split()
  ├── Train:      first 70% of dates  (no shuffle)
  ├── Validation: next  15% of dates
  └── Test:       last  15% of dates
      ↓
train_models() → Baseline, LinearRegression, RandomForest, GradientBoosting
      ↓
select_best_model() → lowest validation RMSE
      ↓
generate_forecast(n_days=30) → iterative prediction (lag rollforward)
      ↓
sales_forecasting_model.pkl  +  outputs/sales_forecast.csv
```

### Customer Segmentation Pipeline

```
cleaned_sales.csv
      ↓
compute_rfm()
  ├── Recency:   (ref_date - last_order_date).days
  ├── Frequency: count(distinct Order ID)
  └── Monetary:  sum(Sales)
      ↓
StandardScaler → rfm_scaled
      ↓
find_optimal_k() → test k=2..8 → elbow + silhouette → optimal k
      ↓
KMeans(n_clusters=k, random_state=42).fit(rfm_scaled)
      ↓
assign_segment_labels() → analyze centroids → assign High Value / Loyal / etc.
      ↓
scaler.pkl + segmentation_model.pkl + outputs/customer_segments.csv
```

---

## Security & Performance Notes

- CORS is restricted to `CORS_ORIGINS` env var (not `*` in production)
- No authentication required (internal tool — add as needed)
- DataFrame is loaded once at startup; all requests filter in-memory (fast)
- TanStack Query prevents duplicate API calls when multiple components need the same data
- Framer Motion respects `prefers-reduced-motion`
- Tailwind CSS is purged at build time — production bundle is minimal
- All images/assets are lazy-loaded
- Chart containers use `ResizeObserver` via Recharts `ResponsiveContainer`

---

## Development Setup

```bash
# Clone
git clone <repo-url>
cd ecommerce-sales-demand-intelligence

# Backend setup
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Place dataset
cp your-dataset.csv data/raw/ecommerce_sales.csv

# Train models (once)
python train_models.py

# Start backend
uvicorn backend.main:app --reload --port 8000

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev

# Or run both together from root
npm install          # installs concurrently
npm run dev          # starts both frontend + backend
```
