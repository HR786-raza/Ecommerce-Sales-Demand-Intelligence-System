# techstack.md — Technology Stack
## E-Commerce Sales & Demand Intelligence System

> **Architecture:** Decoupled SPA + REST API. The frontend is a React web app served independently. The backend is a Python FastAPI service. They communicate over HTTP. This makes the system responsive across all devices (mobile, tablet, desktop) without Streamlit constraints.

---

## Overview Diagram

```
┌─────────────────────────────────────────┐
│           BROWSER / DEVICE              │
│  React SPA  ←→  Recharts / Framer Motion│
│  Tailwind CSS + CSS Variables           │
└─────────────────┬───────────────────────┘
                  │ HTTP / REST (JSON)
┌─────────────────▼───────────────────────┐
│           FASTAPI BACKEND               │
│  Python 3.11+ · Uvicorn · CORS          │
│  Pandas · NumPy · Scikit-learn · Joblib │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│           DATA & MODELS                 │
│  data/raw/          data/processed/     │
│  models/*.pkl       outputs/*.csv       │
└─────────────────────────────────────────┘
```

---

## Frontend Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Framework | **React** | 18.x | Component-based SPA |
| Build tool | **Vite** | 5.x | Fast dev server + production build |
| Language | **TypeScript** | 5.x | Type safety across all components |
| Styling | **Tailwind CSS** | 3.x | Utility-first responsive styling |
| CSS Variables | Native CSS Custom Properties | — | Theme tokens (light/dark) |
| Charts | **Recharts** | 2.x | Composable React chart library |
| Animations | **Framer Motion** | 11.x | Page transitions, micro-interactions |
| Routing | **React Router v6** | 6.x | Client-side navigation |
| State | **Zustand** | 4.x | Global state (theme, filters, data) |
| Data fetching | **TanStack Query (React Query)** | 5.x | Caching, loading states, refetch |
| HTTP client | **Axios** | 1.x | API calls with interceptors |
| Icons | **Lucide React** | latest | Consistent icon set |
| Date handling | **date-fns** | 3.x | Date formatting and arithmetic |
| Number format | **Intl.NumberFormat** | native | Currency and percentage formatting |
| Table | **TanStack Table** | 8.x | Sortable, paginated data tables |
| CSV export | **papaparse** | 5.x | Client-side CSV download |
| Notifications | **react-hot-toast** | 2.x | Toast messages for actions |
| Responsive | Tailwind breakpoints + CSS Grid | — | Mobile-first layout system |

---

## Backend Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Runtime | **Python** | 3.11+ | Core language |
| Web framework | **FastAPI** | 0.110+ | REST API with automatic OpenAPI docs |
| ASGI server | **Uvicorn** | 0.29+ | Production-grade async server |
| CORS | FastAPI CORSMiddleware | — | Allow React dev server |
| Data processing | **Pandas** | 2.x | DataFrame operations |
| Numerical | **NumPy** | 1.26+ | Array operations |
| ML library | **Scikit-learn** | 1.4+ | Models, scalers, metrics |
| Model persistence | **Joblib** | 1.3+ | Save/load `.pkl` files |
| Optional boosting | **XGBoost** | 2.x | Only if meaningful improvement |
| Visualization | **Matplotlib + Seaborn** | 3.x | Notebook charts (not served to UI) |
| API validation | **Pydantic v2** | 2.x | Request/response models |
| Testing | **Pytest** | 8.x | Backend unit tests |
| Dev reload | **Uvicorn --reload** | — | Hot reload in development |

---

## Data Science Stack

| Purpose | Library |
|---|---|
| Data loading | Pandas `read_csv` |
| Cleaning pipeline | Pandas, NumPy |
| Feature engineering | Pandas (shift, rolling, resample) |
| Sales forecasting | Scikit-learn (LinearRegression, RandomForestRegressor, GradientBoostingRegressor) |
| Demand forecasting | Scikit-learn RandomForestRegressor (per-product) |
| Time-series split | `sklearn.model_selection.TimeSeriesSplit` |
| Customer segmentation | Scikit-learn (KMeans, StandardScaler, PCA) |
| Model evaluation | `sklearn.metrics` (MAE, RMSE, R²) |
| Notebooks | Jupyter / JupyterLab |

---

## Development Tooling

| Tool | Purpose |
|---|---|
| `vite` | Frontend dev server (port 5173) |
| `uvicorn --reload` | Backend dev server (port 8000) |
| `eslint` + `prettier` | Frontend code quality |
| `black` + `isort` | Python formatting |
| `pytest` | Backend tests |
| `vitest` | Frontend unit tests |
| `.env` files | Environment config (API URL, etc.) |
| `concurrently` | Run frontend + backend together in dev |

---

## Project Root Scripts

```json
// package.json (frontend)
{
  "scripts": {
    "dev":     "vite",
    "build":   "tsc && vite build",
    "preview": "vite preview",
    "test":    "vitest"
  }
}
```

```bash
# Backend commands
uvicorn backend.main:app --reload --port 8000
python train_models.py
pytest tests/
```

---

## Responsive Strategy

| Breakpoint | Tailwind | Target | Layout |
|---|---|---|---|
| `< 640px` | `sm:` | Mobile portrait | Single column, stacked nav drawer |
| `640–768px` | `sm:` | Mobile landscape | Single column, bottom tab nav |
| `768–1024px` | `md:` | Tablet | Collapsible sidebar + 2-col grid |
| `1024–1280px` | `lg:` | Desktop | Fixed sidebar + 3-col grid |
| `1280px+` | `xl:` | Wide desktop | Fixed sidebar + 4-col KPI grid |

**Mobile navigation pattern:** Bottom tab bar (5 primary items) + "More" drawer for secondary pages.  
**Tablet navigation pattern:** Collapsible icon-only sidebar (expands on hover/tap).  
**Desktop navigation pattern:** Fixed 260px sidebar with full labels.

---

## API Communication

All API endpoints return JSON. The React frontend fetches from `VITE_API_BASE_URL` (default: `http://localhost:8000`).

```
GET  /api/kpis?start=&end=&region=&category=
GET  /api/sales/trend?period=daily|weekly|monthly
GET  /api/sales/by-category
GET  /api/products/top?n=10&metric=revenue
GET  /api/products/bottom?n=10
GET  /api/products/profitability
GET  /api/customers/metrics
GET  /api/customers/top?n=10
GET  /api/customers/segments
GET  /api/regions/summary
GET  /api/forecast/sales?days=7|30
GET  /api/forecast/demand?product=&days=7|30
GET  /api/inventory/summary
GET  /api/inventory/table
GET  /api/discount/analysis
GET  /api/seasonality
GET  /api/filters/options        ← returns available filter values
POST /api/export/csv             ← triggers download
```

---

## File Structure (Full)

```
ecommerce-sales-demand-intelligence/
│
├── frontend/                        ← React + Vite SPA
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                  ← KPICard, Chart, Table, Badge, etc.
│   │   │   ├── layout/              ← Sidebar, TopBar, MobileNav
│   │   │   └── charts/              ← LineChart, BarChart, ScatterPlot, etc.
│   │   ├── pages/
│   │   │   ├── Overview.tsx
│   │   │   ├── Sales.tsx
│   │   │   ├── Products.tsx
│   │   │   ├── Customers.tsx
│   │   │   ├── Regions.tsx
│   │   │   ├── Forecasting.tsx
│   │   │   ├── DemandForecast.tsx
│   │   │   ├── Inventory.tsx
│   │   │   ├── Discounts.tsx
│   │   │   └── Seasonality.tsx
│   │   ├── store/
│   │   │   ├── filterStore.ts       ← Zustand: global filters
│   │   │   └── themeStore.ts        ← Zustand: dark/light theme
│   │   ├── hooks/
│   │   │   ├── useKPIs.ts
│   │   │   ├── useSales.ts
│   │   │   └── useFilters.ts
│   │   ├── api/
│   │   │   └── client.ts            ← Axios instance + all API calls
│   │   ├── utils/
│   │   │   ├── format.ts            ← Currency, %, number formatters
│   │   │   └── colors.ts            ← Chart color palettes
│   │   ├── styles/
│   │   │   ├── globals.css          ← CSS variables + keyframes
│   │   │   └── themes.css           ← Light/dark token overrides
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/                         ← FastAPI Python service
│   ├── main.py                      ← App entry, CORS, router registration
│   ├── routers/
│   │   ├── kpis.py
│   │   ├── sales.py
│   │   ├── products.py
│   │   ├── customers.py
│   │   ├── regions.py
│   │   ├── forecast.py
│   │   ├── inventory.py
│   │   ├── discount.py
│   │   └── seasonality.py
│   ├── services/                    ← Business logic (calls src/)
│   │   ├── kpi_service.py
│   │   ├── sales_service.py
│   │   └── ...
│   └── schemas/                     ← Pydantic models
│       └── responses.py
│
├── src/                             ← Core Python data science modules
│   ├── data_loader.py
│   ├── data_cleaning.py
│   ├── feature_engineering.py
│   ├── analytics.py
│   ├── forecasting.py
│   ├── segmentation.py
│   └── inventory.py
│
├── data/
│   ├── raw/ecommerce_sales.csv
│   └── processed/cleaned_sales.csv
│
├── models/
│   ├── sales_forecasting_model.pkl
│   ├── demand_forecasting_model.pkl
│   ├── scaler.pkl
│   └── segmentation_model.pkl
│
├── outputs/
│   ├── sales_forecast.csv
│   ├── demand_forecast.csv
│   ├── customer_segments.csv
│   └── inventory_recommendations.csv
│
├── notebooks/
│   ├── 01_data_cleaning.ipynb
│   ├── 02_eda.ipynb
│   ├── 03_feature_engineering.ipynb
│   ├── 04_sales_forecasting.ipynb
│   ├── 05_demand_forecasting.ipynb
│   └── 06_customer_segmentation.ipynb
│
├── tests/
│   ├── test_cleaning.py
│   ├── test_features.py
│   └── test_models.py
│
├── train_models.py
├── requirements.txt
├── package.json                     ← root-level scripts (concurrently)
├── README.md
└── .env.example
```

---

## Environment Variables

```bash
# .env (frontend — Vite)
VITE_API_BASE_URL=http://localhost:8000

# .env (backend)
DATA_RAW_PATH=data/raw/ecommerce_sales.csv
DATA_PROCESSED_PATH=data/processed/cleaned_sales.csv
MODELS_DIR=models/
OUTPUTS_DIR=outputs/
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

---

## Why This Stack (Decision Rationale)

| Decision | Reason |
|---|---|
| React over Streamlit | Full responsive control, mobile support, animations, custom components |
| Vite over CRA | 10–100× faster dev builds, native ESM |
| TypeScript | Catches API contract mismatches early |
| Tailwind | Responsive utilities without fighting CSS specificity |
| Framer Motion | Production-quality animations with `prefers-reduced-motion` built in |
| Recharts | React-native, composable, works with Tailwind color tokens |
| Zustand over Redux | Far less boilerplate for filter + theme state |
| TanStack Query | Automatic caching, stale-while-revalidate, retry logic |
| FastAPI over Flask | Automatic validation, async support, OpenAPI docs for free |
| Pydantic v2 | 5–20× faster validation than v1 |
| TanStack Table | Virtualized sorting, filtering, pagination without re-renders |
