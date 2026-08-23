# prd.md — Product Requirements Document
## E-Commerce Sales & Demand Intelligence System
**Version:** 1.0 | **Stack:** React + FastAPI | **Scope:** Phase 1 + Phase 2

---

## 1. Product Vision

### 1.1 Problem Statement

E-commerce store managers make daily operational decisions — what to restock, which discounts to run, which customers to re-engage — based on fragmented data spread across spreadsheets and basic reports. They cannot easily:

- Predict next week's sales
- Identify which products will run out of stock
- See which customer segments are declining in activity
- Understand whether their discount strategy is eroding profitability
- Access this information on their phone during a warehouse walk

**Result:** Reactive decisions, stockouts, margin erosion, missed retention opportunities.

### 1.2 Vision Statement

> Build a daily intelligence system — not a data science demo — that a store manager opens every morning and trusts to tell them what needs action today.

### 1.3 Success Metrics (qualitative, for this build)

- The overview page answers "how did we do yesterday/this month?" in under 10 seconds
- The inventory page gives a clear restock list without requiring interpretation
- The forecast page shows a confidence-inspiring chart without technical jargon
- The system works on a phone without scrolling past content to find key information

---

## 2. User Persona

**Primary:** E-commerce Operations Manager  
**Technical level:** Intermediate (Excel-comfortable, not a data scientist)  
**Device usage:** 60% desktop (morning review), 30% tablet, 10% mobile (on-the-go checks)  
**Daily questions they need answered:**

1. What were my sales today / this month?
2. Which products are performing best?
3. Which products are losing money?
4. What should I restock before the weekend?
5. What products will have high demand next week?
6. Which customers are most valuable?
7. Which customers haven't bought in a while?
8. Are my discounts hurting profit?
9. When is my next seasonal peak?
10. What are expected sales for the next 7 / 30 days?

---

## 3. Functional Requirements

### FR-D: Data Requirements

#### FR-D-01 Dataset
The system uses the Global Superstore / Kaggle Superstore Sales CSV dataset.

**Required columns:**

| Column | Type | Required |
|---|---|---|
| Order ID | string | ✅ |
| Order Date | date | ✅ |
| Ship Date | date | ✅ |
| Customer ID | string | ✅ |
| Customer Name | string | ✅ |
| Product ID | string | ✅ |
| Product Name | string | ✅ |
| Category | string | ✅ |
| Sub-Category | string | ✅ |
| Region | string | ✅ |
| State | string | ✅ |
| City | string | ✅ |
| Segment | string | ✅ |
| Sales | float | ✅ |
| Quantity | int | ✅ |
| Discount | float | ✅ |
| Profit | float | ✅ |

#### FR-D-02 Derived Fields
The following fields are computed from originals:

| Field | Formula | Type |
|---|---|---|
| `profit_margin` | `Profit / Sales × 100` | derived |
| `order_year/month/week/dow/quarter` | from Order Date | derived |
| `is_weekend` | `dow ∈ {5,6}` | derived |
| `lag_1/7/14/30` | `.shift(n)` on daily_sales | derived |
| `rolling_mean_7/14/30` | `.rolling(n).mean()` | derived |
| `recency` | `(ref_date − last_order).days` | derived (RFM) |
| `frequency` | `count(distinct Order ID)` | derived (RFM) |
| `monetary` | `sum(Sales)` | derived (RFM) |

#### FR-D-03 Simulated Fields
These fields are NOT in the original dataset. They are simulated for demonstration and must be labeled as such in the UI.

| Field | Simulation method |
|---|---|
| `current_stock` | `avg_daily_demand × U(0.5, 3.0)`, seed=42 |
| `safety_stock` | formula: `z × sqrt(lead_time) × std_dev` |
| `reorder_point` | formula: `avg_demand × lead_time + safety_stock` |
| `recommended_qty` | formula: `max(0, forecast_30d − stock + safety_stock)` |
| `stock_status` | threshold: Critical / Low / Healthy |

#### FR-D-04 Data Cleaning Rules

| Rule | Action |
|---|---|
| Exact duplicate rows | Remove |
| Unparseable Order Date | Remove row |
| Sales ≤ 0 | Remove row |
| Quantity ≤ 0 | Remove row |
| Discount outside [0,1] | Clip to [0,1] |
| Null Sales | Fill with column median |
| Null Quantity | Fill with 1 |
| Null Discount | Fill with 0.0 |
| Null Profit | Fill with 0.0 |
| Null string fields | Fill with 'Unknown' |

---

### FR-API: Backend Requirements

#### FR-API-01 Framework
FastAPI with Uvicorn. Python 3.11+. Pydantic v2 for all request/response models.

#### FR-API-02 Filter Parameters
All analytics endpoints accept:

```
start       date    optional, defaults to dataset min date
end         date    optional, defaults to dataset max date
region      str[]   optional, comma-separated
category    str[]   optional, comma-separated
sub_category str[]  optional
segment     str[]   optional
```

#### FR-API-03 Response Contract
All endpoints return consistent JSON. Empty results return `200` with empty arrays, not `404`.

#### FR-API-04 Error Responses

| Scenario | HTTP Code | JSON key |
|---|---|---|
| CSV missing | 503 | `"error": "data_not_found"` |
| Model missing | 503 | `"error": "models_not_found"` |
| Invalid date format | 422 | Pydantic validation error |
| Filter returns 0 rows | 200 | empty arrays |
| Product not found (demand) | 200 | `"insufficient_data": true` |

#### FR-API-05 Startup
On `startup`, the backend must:
1. Load cleaned CSV into a module-level DataFrame
2. Load all `.pkl` models into a module-level dict
3. Log readiness: row count, model list

#### FR-API-06 Performance
The in-memory DataFrame is filtered per-request (no disk reads after startup). All filtering is Pandas boolean indexing — no SQL queries.

---

### FR-UI: Frontend Requirements

#### FR-UI-01 Framework
React 18 + Vite + TypeScript. Not Streamlit. Not Dash.

#### FR-UI-02 Responsive Breakpoints

| Viewport | Layout | Navigation |
|---|---|---|
| < 640px | Single column | Bottom tab bar (5 tabs) + drawer |
| 640–1023px | Two-column where space allows | Collapsible icon sidebar |
| 1024px+ | Multi-column grid | Fixed sidebar (260px) |

#### FR-UI-03 Theme
Dark and light modes. Toggle persisted to `localStorage`. All colors from CSS custom properties — no hardcoded hex in components.

#### FR-UI-04 Global Filters
Sidebar filter panel (desktop) / bottom sheet (mobile) with:
- Date range picker
- Region multi-select (or pill toggles)
- Category multi-select (cascades to Sub-Category)
- Customer segment multi-select
- Reset all filters button

Filters update all visible data via TanStack Query key invalidation.

#### FR-UI-05 KPI Cards
8 KPI cards on Overview page. Each must:
- Display label, value, delta vs prior period
- Have a metric-specific gradient top stripe
- Have hover lift animation
- Handle loading state with skeleton

#### FR-UI-06 Charts
All charts use Recharts with `ResponsiveContainer`. Each chart must:
- Have title + subtitle
- Show a tooltip on hover/tap
- Use the project's color palette
- Render at reduced height on mobile
- Have a download CSV button when paired with a table

#### FR-UI-07 Data Tables
TanStack Table v8. All tables must:
- Be sortable by clicking column headers
- Show sort direction indicator
- Have pagination (10 rows default)
- Have a CSV export button
- Show negative profit values in danger color
- Handle empty state gracefully

#### FR-UI-08 Loading States
Every data-dependent section shows a skeleton while the API request is in-flight. No "undefined" or blank spaces visible to the user.

#### FR-UI-09 Empty States
When a filter returns zero results, show the EmptyState component with a "Reset filters" button. Never show an error traceback.

#### FR-UI-10 Insight Text
Below key charts, an `InsightBlock` component shows one computed sentence. Example: "Technology generates 37% of revenue at a 29% margin — 2.3× the store average." Only shown when the data actually supports the claim.

#### FR-UI-11 Animations
- Page transitions: Framer Motion `AnimatePresence` with `pageVariant`
- KPI card entry: staggered `cardVariant`
- Number display: `numberVariant` (spring)
- All animations respect `prefers-reduced-motion`
- No animation runs longer than 420ms

#### FR-UI-12 Accessibility
- All icons accompanied by `aria-label` or text
- Color never the sole differentiator (also icon + text for status)
- Focus rings visible on keyboard navigation
- Font size minimum 11px

---

### FR-ML: Machine Learning Requirements

#### FR-ML-01 No Data Leakage
Lag and rolling features: only computed with `.shift()` and `.rolling()` on past data. Time series split: strictly chronological (Train 70% / Val 15% / Test 15%). No `shuffle=True` anywhere in time-series pipelines.

#### FR-ML-02 Sales Forecasting
- Must compare ≥ 4 models (Baseline, LinearRegression, RandomForest, GradientBoosting)
- Best model selected by lowest validation RMSE
- Must generate both 7-day and 30-day forecasts
- Forecast generated by iterative rollforward (each prediction feeds next lag_1)

#### FR-ML-03 Demand Forecasting
- Top 20 products by total Quantity
- Products with < 50 daily observations: excluded, API returns `"skipped": true`
- MAPE computed only on non-zero actual values

#### FR-ML-04 Customer Segmentation
- RFM computed with reference date = `max(Order Date) + 1 day`
- k tested from 2 to 8
- Optimal k by highest average silhouette score
- Segment labels assigned after cluster centroid analysis, not before

#### FR-ML-05 Inventory Simulation
- `random.seed(42)` for reproducibility
- `lead_time_days` must be configurable (API query param)
- All inventory fields labeled "SIMULATED" in API response and UI

#### FR-ML-06 Model Persistence
- All models saved with `joblib` to `models/`
- Dashboard loads models on backend startup — never retrains on a request
- `train_models.py` is the only script that trains and saves

#### FR-ML-07 Reproducibility
- `random_state=42` everywhere
- Fixed seeds documented in `train_models.py`

---

### FR-T: Testing Requirements

#### FR-T-01 Backend Tests (pytest)
- `test_cleaning.py`: duplicate removal, date parse, negative sales removal, discount clip, null fill
- `test_features.py`: time columns exist, profit margin formula, lag NaN on row 0, RFM accuracy
- `test_models.py`: evaluate_metrics perfect score, reorder formula, stock status logic, recommended_qty

#### FR-T-02 Frontend Tests (vitest)
- `format.test.ts`: formatCurrency, formatPct, formatDelta
- `KPICard.test.tsx`: renders label + value, shows skeleton on loading
- `EmptyState.test.tsx`: renders when data is empty array

---

## 4. Non-Functional Requirements

### NFR-P: Performance

| Metric | Target |
|---|---|
| Backend startup time | < 8 seconds (CSV load + model load) |
| API response time (analytics) | < 300ms for filtered in-memory queries |
| API response time (forecast) | < 500ms (loaded model, no training) |
| Frontend initial paint | < 2 seconds on fast 3G |
| Filter update → chart re-render | < 500ms perceived (TanStack Query cache) |
| Animation frame rate | 60fps (no jank) |

### NFR-R: Reliability

- Application must never show an error traceback to end users
- Missing model files must produce a `503` with a helpful message, not a `500`
- Empty filter results must produce an `EmptyState`, not a crash
- Backend must handle `NaN` and `Inf` in data before returning JSON (replace with `null`)

### NFR-SEC: Security

- CORS restricted to `CORS_ORIGINS` env var
- No secrets in frontend code (API URL from `VITE_API_BASE_URL`)
- No `eval()` or `dangerouslySetInnerHTML` in React components
- Input params validated by Pydantic before reaching service layer

### NFR-M: Maintainability

- Each `src/` module is independently importable and testable (no FastAPI imports)
- Each React page imports from `api/client.ts` only (no direct `fetch()` in pages)
- CSS tokens in `themes.css` only — no hardcoded hex in components or Tailwind config values
- Framer Motion variants in `utils/motionVariants.ts` — not inline in components
- Chart config in `utils/chartConfig.ts` — not inline in chart components

### NFR-A: Accessibility

- WCAG 2.1 Level AA target
- Color contrast ≥ 4.5:1 for text in both themes
- All interactive elements keyboard-navigable
- `prefers-reduced-motion` respected globally via CSS

### NFR-RESP: Responsiveness

- Minimum tested viewport: 360px × 640px (low-end Android)
- No horizontal scrolling on page level (within-table scroll is acceptable)
- Touch targets minimum 44px × 44px

---

## 5. Out of Scope

| Feature | Reason |
|---|---|
| Customer churn prediction | Phase 3 |
| Product recommendation engine | Phase 3 |
| Market basket analysis | Phase 3 |
| LLM / AI narrative insights | Phase 3 |
| Automated email / SMS | Phase 3 |
| Advanced anomaly detection | Phase 3 |
| User authentication | Not required for internal tool |
| Real-time data streaming | Batch CSV input only |
| Cloud deployment (AWS/GCP/Azure) | Local dev scope only |
| Database backend (PostgreSQL etc.) | File-based CSV only |
| Multi-tenant / multi-store | Single store only |

---

## 6. Assumptions

| Assumption | Detail |
|---|---|
| Dataset size | 5,000–15,000 rows; at least 2 years of data |
| Single currency | All sales treated as one currency unit |
| No latitude/longitude | Geographic map optional; skip if missing |
| Demand model data requirement | ≥ 50 daily observations per product |
| Lead time default | 7 days (configurable) |
| Safety stock z-score | 1.65 (95% service level) |
| Inventory data | Not in dataset — all stock levels simulated |
| Stationarity | Sales forecasting assumes approximately stationary patterns |
| Operating system | Windows/macOS/Linux (local dev) |

---

## 7. Complete Acceptance Criteria

### Phase 1

- [ ] Backend starts without errors; logs row count
- [ ] Frontend opens in browser and renders without console errors
- [ ] 8 KPI cards show dynamically computed values
- [ ] Date range filter updates all charts and KPIs
- [ ] Category filter cascades to Sub-Category
- [ ] Region filter works
- [ ] Reset filters restores full dataset
- [ ] Empty filter result shows EmptyState, no crash
- [ ] Dark / light theme toggle works and persists on reload
- [ ] Mobile layout (360px) is navigable via bottom tab bar
- [ ] Tablet layout (768px) shows icon-only sidebar
- [ ] Desktop layout (1200px) shows full sidebar
- [ ] Sales trend chart toggles Daily / Weekly / Monthly
- [ ] Product profitability scatter renders with quadrant labels
- [ ] Negative profit values shown in danger color in tables
- [ ] All tables are sortable
- [ ] All CSV export buttons produce valid files
- [ ] Loading skeletons visible while API fetches
- [ ] InsightBlock text uses actual computed values (not hardcoded)
- [ ] `prefers-reduced-motion` disables animations
- [ ] No hardcoded KPI values anywhere

### Phase 2

- [ ] `python train_models.py` completes with all models saved
- [ ] `GET /api/forecast/sales?days=30` returns correct schema
- [ ] Sales forecast page renders historical + forecast chart
- [ ] 7-day / 30-day toggle re-fetches and re-renders
- [ ] Model comparison table shows all 4 models
- [ ] Best model row is visually highlighted
- [ ] Demand forecast product dropdown lists available products
- [ ] Insufficient-data products show a message (not a crash)
- [ ] Customer segments page shows segment cards with correct labels
- [ ] PCA scatter renders with color-coded clusters
- [ ] Inventory simulated data disclaimer is visible and prominent
- [ ] Lead time slider updates inventory table
- [ ] Critical status dots animate (blink)
- [ ] Reorder formula shown in detail panel
- [ ] All Phase 2 CSV downloads work
- [ ] Missing models return 503 with helpful message
- [ ] `pytest tests/ -v` — all tests pass
- [ ] No time-series data shuffle anywhere in codebase

---

## 8. Deliverables

| Deliverable | Status |
|---|---|
| `data/raw/ecommerce_sales.csv` | Required input (user provides) |
| `data/processed/cleaned_sales.csv` | Generated by `train_models.py` |
| `src/*.py` (7 modules) | Built |
| `backend/` (FastAPI service) | Built |
| `frontend/` (React SPA) | Built |
| `models/*.pkl` (4 files) | Generated by `train_models.py` |
| `outputs/*.csv` (4 files) | Generated by `train_models.py` |
| `notebooks/01–06_*.ipynb` | Built |
| `tests/*.py` | Built |
| `train_models.py` | Built |
| `README.md` | Built |
| `reports/business_insights_report.md` | Built |
| `architecture.md` | ✅ Done |
| `design.md` | ✅ Done |
| `phases.md` | ✅ Done |
| `prd.md` | ✅ Done |
| `techstack.md` | ✅ Done |
| `claude.md` | ✅ Done |
