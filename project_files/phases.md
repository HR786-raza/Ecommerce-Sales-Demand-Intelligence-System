# phases.md — Phase Breakdown
## E-Commerce Sales & Demand Intelligence System

---

## Phase Map

```
Phase 1  →  Core Analytics + Dashboard UI
Phase 2  →  Machine Learning + Forecasting + Segmentation + Inventory
Phase 3  →  EXPLICITLY OUT OF SCOPE (documented below)
```

---

## Phase 1 — Core Business Analytics

**Target:** End of Day 1  
**Goal:** A fully working React + FastAPI dashboard with live data, all Phase 1 pages, and global filters.

---

### P1.1 — Data Foundation

| Task | Module | Output |
|---|---|---|
| Load raw CSV, validate columns | `src/data_loader.py` | Raw DataFrame + validation dict |
| Clean data (dedup, dates, nulls, clips) | `src/data_cleaning.py` | `data/processed/cleaned_sales.csv` |
| Add time features (year, month, dow, quarter, is_weekend) | `src/feature_engineering.py` | Enriched DataFrame |
| Add profit margin column | `src/feature_engineering.py` | `profit_margin` field |
| Backend startup: load CSV, validate | `backend/main.py` | In-memory DataFrame singleton |

---

### P1.2 — FastAPI Endpoints (Phase 1)

| Endpoint | Router | Returns |
|---|---|---|
| `GET /api/filters/options` | `filters.py` | Available years, regions, categories, segments, products |
| `GET /api/kpis` | `kpis.py` | 8 KPI values + growth directions |
| `GET /api/sales/trend` | `sales.py` | Date + sales series (daily/weekly/monthly) |
| `GET /api/sales/by-category` | `sales.py` | Category breakdown |
| `GET /api/sales/by-subcategory` | `sales.py` | Sub-category breakdown |
| `GET /api/sales/by-segment` | `sales.py` | Segment breakdown |
| `GET /api/products/top` | `products.py` | Top N by metric |
| `GET /api/products/bottom` | `products.py` | Bottom N by metric |
| `GET /api/products/profitability` | `products.py` | Scatter data |
| `GET /api/customers/metrics` | `customers.py` | Customer summary metrics |
| `GET /api/customers/top` | `customers.py` | Top N customers |
| `GET /api/regions/summary` | `regions.py` | By-region aggregation |
| `GET /api/regions/states` | `regions.py` | By-state aggregation |
| `GET /api/discount/analysis` | `discount.py` | Discount bands + profit |
| `GET /api/seasonality` | `seasonality.py` | Monthly/weekly/quarterly patterns |

All endpoints accept common filter query params: `start`, `end`, `region[]`, `category[]`, `sub_category[]`, `segment[]`.

---

### P1.3 — Frontend Pages (Phase 1)

#### Executive Overview
- 8 KPI cards (2 rows × 4) with staggered entry animation
- Sales trend line chart (Daily/Weekly/Monthly toggle)
- Top 5 products compact table
- Inventory snapshot stub (Critical/Low/Healthy counts, populated in Phase 2)
- Filter summary line

#### Sales Analytics
- Sales trend chart with period selector
- Sales by category (horizontal bar)
- Sales by segment (donut)
- Sales by sub-category (grouped bar: revenue + profit)
- MoM + YoY growth metrics
- Insight text block

#### Product Analytics
- Three tabs: Top Products | Underperformers | Profitability Map
- Top/bottom 10 table + chart per tab
- Scatter plot with quadrant labels
- Negative profit highlighted in danger color

#### Customer Analytics
- Customer metrics row (5 mini-KPIs)
- Top 10 customers table (sortable)
- Revenue by segment bar chart
- AOV by segment bar chart
- Segment donut

#### Regional Analytics
- Region KPI cards (4)
- Revenue + Profit by region (side-by-side bars)
- Region → State drill-down (select region → show state bars)
- State-level table

#### Discount Analysis
- Discount distribution histogram
- Avg profit by discount band
- Avg sales by discount band
- Band summary table
- Insight text

#### Seasonality
- Avg sales by month (bar)
- Avg sales by day of week (bar)
- Revenue by quarter (bar)
- Optional: heatmap (month × weekday)

---

### P1.4 — Frontend Infrastructure (Phase 1)

| Task | File | Notes |
|---|---|---|
| App shell (sidebar + topbar + layout) | `components/layout/` | Desktop + tablet + mobile |
| Sidebar navigation | `Sidebar.tsx` | Animated, active state, section grouping |
| Mobile drawer + bottom tab bar | `MobileNav.tsx` | Bottom tab: 5 items |
| Filter panel | `FilterPanel.tsx` | In sidebar (desktop), bottom sheet (mobile) |
| Theme toggle (dark/light) | `themeStore.ts` + toggle button | Persisted to localStorage |
| CSS variables + animations | `globals.css`, `themes.css` | All tokens |
| Axios client | `api/client.ts` | Base URL from env, interceptors |
| All hooks (useKPIs, useSales, etc.) | `hooks/` | TanStack Query wrappers |
| KPICard component | `ui/KPICard.tsx` | Framer Motion, gradient stripe |
| ChartCard wrapper | `ui/ChartCard.tsx` | Consistent card frame for charts |
| DataTable component | `ui/DataTable.tsx` | TanStack Table, sortable, CSV export |
| StatusBadge | `ui/StatusBadge.tsx` | Critical/Low/Healthy |
| EmptyState | `ui/EmptyState.tsx` | Shown when API returns empty |
| Skeleton | `ui/Skeleton.tsx` | Loading state for all components |
| InsightBlock | `ui/InsightBlock.tsx` | Data-driven text below charts |

---

### P1.5 — Phase 1 Acceptance Criteria

- [ ] `uvicorn backend.main:app --reload` starts, logs "X rows loaded"
- [ ] `npm run dev` opens browser to working dashboard
- [ ] All 8 KPI values are correct and dynamically computed
- [ ] Date range filter updates all visible charts and KPIs
- [ ] Category filter cascades to Sub-Category options
- [ ] Empty filter result shows EmptyState, no crash
- [ ] Dark/light theme toggles correctly — all colors switch
- [ ] Dashboard is usable on mobile (360px width minimum)
- [ ] Sidebar collapses to icon-only on tablet
- [ ] Bottom tab bar appears on mobile
- [ ] Sales trend chart switches between Daily / Weekly / Monthly
- [ ] Top 10 products table is sortable by any column
- [ ] Profitability scatter renders with quadrant labels
- [ ] All CSV download buttons produce a valid file
- [ ] Discount bands correctly group orders
- [ ] No hardcoded values anywhere in the frontend
- [ ] All animations respect `prefers-reduced-motion`
- [ ] API responses cached 30s (no duplicate requests on tab switch)

---

## Phase 2 — Machine Learning & Advanced Intelligence

**Target:** End of Day 2  
**Goal:** All ML models trained, Phase 2 endpoints live, Phase 2 pages rendered.

---

### P2.1 — Sales Forecasting (`src/forecasting.py`)

**Features used:**

```
Time:    year, month, week, day, dow, quarter, is_weekend
Lag:     lag_1, lag_7, lag_14, lag_30
Rolling: rolling_mean_7, rolling_mean_14, rolling_mean_30
```

**Validation (no data leakage):**

```
All data → sort by date → no shuffle
  Train:      first 70%
  Validation: next  15%  ← model selection
  Test:       last  15%  ← final reporting
```

**Models compared:**

| Model | sklearn class | Params |
|---|---|---|
| Baseline | manual (rolling mean) | window=7 |
| Linear Regression | `LinearRegression` | default |
| Random Forest | `RandomForestRegressor` | n_estimators=100, random_state=42 |
| Gradient Boosting | `GradientBoostingRegressor` | n_estimators=100, random_state=42 |
| XGBoost (optional) | `XGBRegressor` | only if ImportError-safe |

**Selection:** lowest validation RMSE.  
**Output:** `models/sales_forecasting_model.pkl` + `outputs/sales_forecast.csv`

---

### P2.2 — Product Demand Forecasting (`src/forecasting.py`)

- One Random Forest model per product (top 20 by quantity)
- Products with < 50 daily observations: skipped, noted in API response
- Same feature set as sales forecasting but on daily Quantity
- MAPE: computed only on non-zero actual values; if all zero → report MAE/RMSE only
- Output: `outputs/demand_forecast.csv`

---

### P2.3 — Customer Segmentation (`src/segmentation.py`)

**RFM Calculation:**

| Metric | Formula |
|---|---|
| Recency | `(max_date + 1) − last_order_date` (days) |
| Frequency | `count(distinct Order ID)` per customer |
| Monetary | `sum(Sales)` per customer |

**Clustering:**
- `StandardScaler` → `KMeans(k, random_state=42)`
- k tested: 2–8
- Selection: highest average silhouette score
- Labels assigned after centroid analysis (not pre-labelled)
- Output: `models/segmentation_model.pkl`, `models/scaler.pkl`, `outputs/customer_segments.csv`

**Segment label decision rules:**

| Centroid profile | Label |
|---|---|
| Low recency + high frequency + high monetary | High Value |
| Low/mid recency + high frequency | Loyal |
| Low recency (new) + very low frequency | New Customers |
| High recency (long ago) + was buying regularly | At Risk |
| High recency + low frequency + low monetary | Low Value |

---

### P2.4 — Inventory Intelligence (`src/inventory.py`)

**Disclaimer (shown in UI):** "Inventory levels are SIMULATED from historical demand. This is not real stock data."

**Formulas (documented, configurable via API query params):**

```python
safety_stock    = z_score × sqrt(lead_time) × std_daily_demand
                  default: z=1.65, lead_time=7 days

reorder_point   = avg_daily_demand × lead_time + safety_stock

recommended_qty = max(0, predicted_30d_demand − current_stock + safety_stock)

stock_status:
  "Critical"   if current_stock < safety_stock
  "Low Stock"  if current_stock < reorder_point
  "Healthy"    otherwise
```

**Current stock simulation:**
```python
random.seed(42)
current_stock[product] = int(avg_daily_demand[product] × random.uniform(0.5, 3.0))
```

---

### P2.5 — Phase 2 FastAPI Endpoints

| Endpoint | Notes |
|---|---|
| `GET /api/forecast/sales?days=7\|30` | Returns historical + forecast + model comparison |
| `GET /api/forecast/demand?product=NAME&days=7\|30` | Per-product demand forecast |
| `GET /api/forecast/products-list` | Products available for demand forecast |
| `GET /api/customers/segments` | RFM segment summary table |
| `GET /api/customers/rfm` | Full RFM data for PCA scatter |
| `GET /api/inventory/summary` | Critical/Low/Healthy counts |
| `GET /api/inventory/table?lead_time=7` | Full inventory table (lead_time configurable) |

If models are not trained: return `503` with `{"error": "models_not_found", "message": "Run python train_models.py first"}`.

---

### P2.6 — Phase 2 Frontend Pages

#### Sales Forecast Page

```
[7 Days ○] [30 Days ●]
[Model: GradientBoosting] [MAE $1,102] [RMSE $1,241] [R² 0.87]  ← mini metrics row

Historical + Forecast Chart (Recharts ComposedChart)
  Historical area: indigo fill
  Forecast line: cyan dashed + light cyan fill
  Reference line at forecast start

[Model Comparison Table — 4 rows, best highlighted]

[Forecast Data Table — download CSV]
```

#### Demand Forecast Page

```
[Select Product: ▾ dropdown]
  → Shows: "Insufficient data (< 50 obs)" for skipped products

Historical demand area chart for selected product

[7-Day Forecast Table]  |  [30-Day Forecast Table]

[Model Metrics: MAE / RMSE]
[Download Demand Forecast CSV]
```

#### Customer Segmentation Section (on Customers page)

Added below existing Phase 1 customer tables:

```
[Segment Summary Cards — 5 cards, one per label]
  Card: label + count + avg recency + avg spend
  Border color: accent per segment

[RFM Distribution — 3 charts: Recency hist | Frequency hist | Monetary hist]
  Color-coded by segment

[PCA Cluster Scatter — 2D projection, color by segment]
  Tooltip: customer ID + segment + R/F/M values

[Segment Table — sortable, download CSV]
```

#### Inventory Page

Full page (not embedded):

```
[⚠️ Simulated data disclaimer — amber banner]

[Status Summary: 🔴 Critical | 🟡 Low | 🟢 Healthy]  ← filter table on click

[Lead Time slider: 3d | 5d | 7d | 10d | 14d]  ← re-fetches with ?lead_time=N

[Inventory Table — sortable, status badge, reorder qty]
  Click row → expand detail: stock vs reorder_point progress bar + formula

[Download Recommendations CSV]
```

---

### P2.7 — Tests

```
tests/
├── test_cleaning.py    ← duplicates, dates, negative sales, discount clip, null fill
├── test_features.py    ← time features, lag NaN on row 0, rolling no leakage, RFM math
└── test_models.py      ← metrics (MAE=0 on perfect), reorder formula, stock status rules
```

Run: `pytest tests/ -v`

---

### P2.8 — train_models.py

```
python train_models.py
```

1. Load + clean data (skip if cleaned already exists)
2. Run sales forecasting → print model comparison table → save best model
3. Run demand forecasting (top 20 products) → save → print summary
4. Run segmentation → print optimal k + segment table → save models
5. Generate inventory report → save
6. Print: "✅ All models saved. ✅ Outputs saved. Run: npm run dev + uvicorn …"

Timing printed per step. Errors in one step don't stop others.

---

### Phase 2 Acceptance Criteria

- [ ] `python train_models.py` completes, all `.pkl` files exist
- [ ] `GET /api/forecast/sales?days=30` returns correct JSON
- [ ] Sales forecast chart shows historical + forecast regions
- [ ] 7-day and 30-day toggling works
- [ ] Model comparison table shows all 4 models
- [ ] Demand forecast product dropdown lists available products
- [ ] Per-product chart and tables render correctly
- [ ] Customer segments page shows 5 segment cards
- [ ] PCA scatter renders with color-coded segments
- [ ] Inventory table sorted by status (Critical first)
- [ ] Lead time slider re-fetches inventory data
- [ ] Simulated inventory disclaimer is visible
- [ ] Detail row expand shows reorder formula breakdown
- [ ] All Phase 2 CSV downloads work
- [ ] Missing models return 503 (not 500 crash)
- [ ] `pytest tests/` — all tests pass
- [ ] No data leakage (code review: no .shift(-1), no future data in features)

---

## Phase 3 — NOT IMPLEMENTED

These features are explicitly excluded. If requested in the UI, show: "Coming in a future release."

| Feature | Status |
|---|---|
| Customer churn prediction | ❌ Out of scope |
| Product recommendation engine | ❌ Out of scope |
| Market basket analysis | ❌ Out of scope |
| AI/LLM-generated narrative insights | ❌ Out of scope |
| Automated email / SMS alerts | ❌ Out of scope |
| Advanced anomaly detection | ❌ Out of scope |
| Real-time data streaming | ❌ Out of scope |
| Multi-user authentication | ❌ Out of scope |
| Cloud deployment pipeline | ❌ Out of scope |

---

## Dependency Map

```
Phase 1 requires:
  data/raw/ecommerce_sales.csv
    → data_loader → data_cleaning → cleaned_sales.csv
    → feature_engineering (time features, profit margin)
    → analytics.py (all Phase 1 aggregations)
    → backend routers → React pages

Phase 2 requires (Phase 1 complete +):
  cleaned_sales.csv + feature_engineering (lag/rolling)
    → forecasting.py → models/sales_forecasting_model.pkl
                     → outputs/sales_forecast.csv
    → forecasting.py → per-product demand models
                     → outputs/demand_forecast.csv
    → segmentation.py → models/scaler.pkl + segmentation_model.pkl
                      → outputs/customer_segments.csv
    → inventory.py (uses demand forecast)
                  → outputs/inventory_recommendations.csv
    → Phase 2 backend routers → Phase 2 React pages
```
