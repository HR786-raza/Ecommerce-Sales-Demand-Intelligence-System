# claude.md — 2-Day Build Plan with Claude Prompts
## E-Commerce Sales & Demand Intelligence System
### Stack: React 18 + Vite + TypeScript + FastAPI + Python 3.11

> **How to use this file:** Paste each prompt into Claude Code (or claude.ai) in order. Each step assumes the previous is complete. Steps marked ⚡ are the most complex — allocate extra time.

---

# DAY 1 — Foundation + Backend + Phase 1 Dashboard

**Goal by end of Day 1:** Full working React + FastAPI dashboard, all Phase 1 pages live, responsive on all devices, dark/light theme working.

---

## STEP 1.1 — Project Scaffolding (10 min)

```
Create a complete project folder structure for "ecommerce-sales-demand-intelligence" with:

BACKEND (Python):
  backend/
    __init__.py
    main.py
    routers/ (create __init__.py + kpis.py, sales.py, products.py, customers.py,
               regions.py, forecast.py, inventory.py, discount.py, seasonality.py, filters.py)
    services/ (create __init__.py + data_service.py, kpi_service.py, sales_service.py,
                product_service.py, customer_service.py, region_service.py,
                forecast_service.py, inventory_service.py, discount_service.py,
                seasonality_service.py)
    schemas/ (__init__.py + responses.py)

DATA SCIENCE (Python):
  src/
    __init__.py
    data_loader.py
    data_cleaning.py
    feature_engineering.py
    analytics.py
    forecasting.py
    segmentation.py
    inventory.py

DATA + MODELS + OUTPUTS:
  data/raw/.gitkeep
  data/processed/.gitkeep
  models/.gitkeep
  outputs/charts/.gitkeep

NOTEBOOKS:
  notebooks/01_data_cleaning.ipynb
  notebooks/02_eda.ipynb
  notebooks/03_feature_engineering.ipynb
  notebooks/04_sales_forecasting.ipynb
  notebooks/05_demand_forecasting.ipynb
  notebooks/06_customer_segmentation.ipynb

FRONTEND (React + Vite + TypeScript):
  frontend/
    public/
    src/
      components/
        ui/ (KPICard.tsx, ChartCard.tsx, DataTable.tsx, StatusBadge.tsx,
             EmptyState.tsx, Skeleton.tsx, InsightBlock.tsx, Button.tsx)
        layout/ (AppShell.tsx, Sidebar.tsx, TopBar.tsx, MobileNav.tsx,
                 FilterPanel.tsx, NavItem.tsx)
        charts/ (LineChart.tsx, BarChart.tsx, DonutChart.tsx, ScatterPlot.tsx,
                 AreaChart.tsx, HistogramChart.tsx)
      pages/ (Overview.tsx, Sales.tsx, Products.tsx, Customers.tsx, Regions.tsx,
              Forecasting.tsx, DemandForecast.tsx, Inventory.tsx,
              Discounts.tsx, Seasonality.tsx, NotFound.tsx)
      store/ (filterStore.ts, themeStore.ts)
      hooks/ (useKPIs.ts, useSales.ts, useProducts.ts, useCustomers.ts,
              useRegions.ts, useForecast.ts, useInventory.ts,
              useDiscount.ts, useSeasonality.ts, useFilters.ts)
      api/ (client.ts)
      utils/ (format.ts, colors.ts, motionVariants.ts, chartConfig.ts)
      styles/ (globals.css, themes.css)
      App.tsx
      main.tsx
      router.tsx
    index.html
    vite.config.ts
    tailwind.config.ts
    tsconfig.json
    tsconfig.node.json
    .env.example

TESTS:
  tests/__init__.py
  tests/test_cleaning.py
  tests/test_features.py
  tests/test_models.py

ROOT FILES:
  train_models.py
  requirements.txt
  reports/business_insights_report.md
  .gitignore
  .env.example
  README.md

Create requirements.txt with:
  fastapi>=0.110.0
  uvicorn[standard]>=0.29.0
  pandas>=2.0.0
  numpy>=1.26.0
  scikit-learn>=1.4.0
  joblib>=1.3.0
  pydantic>=2.0.0
  matplotlib>=3.8.0
  seaborn>=0.13.0
  xgboost>=2.0.0
  pytest>=8.0.0
  python-multipart
  python-dotenv

After creating all files, print the complete tree.
```

---

## STEP 1.2 — Frontend Init (15 min)

```
Set up the React + Vite frontend inside the frontend/ directory.

Create frontend/package.json with these exact dependencies:
{
  "name": "ecom-intelligence-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest"
  },
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.23.0",
    "@tanstack/react-query": "^5.32.0",
    "@tanstack/react-table": "^8.17.0",
    "axios": "^1.7.0",
    "zustand": "^4.5.0",
    "framer-motion": "^11.2.0",
    "recharts": "^2.12.0",
    "lucide-react": "^0.378.0",
    "date-fns": "^3.6.0",
    "papaparse": "^5.4.0",
    "react-hot-toast": "^2.4.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.3.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/papaparse": "^5.3.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.4.0",
    "vite": "^5.2.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "vitest": "^1.6.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.4.0"
  }
}

Create frontend/vite.config.ts:
  - React plugin
  - Proxy /api to http://localhost:8000
  - Port 5173

Create frontend/tailwind.config.ts:
  - content: ['./src/**/*.{ts,tsx}']
  - theme.extend.fontFamily: sans = Inter, display = Syne, mono = JetBrains Mono
  - theme.extend.colors mapped to CSS variables:
    surface: { base, 1, 2, 3 }
    accent: { primary, secondary, tertiary, danger, warm }
    border: { subtle, default, strong, accent }
    tx: { primary, secondary, muted }
  - theme.extend.boxShadow: card, elevated, glow-accent
  - theme.extend.animation: ambient-drift, status-blink, shimmer, border-glow

Create frontend/tsconfig.json: strict mode, paths alias @ → src/

Create frontend/index.html: title "E-Commerce Intelligence", links to Google Fonts Inter 300-700 + Syne 700/800

Show me all 5 config files in full.
```

---

## STEP 1.3 — CSS Design System ⚡ (20 min)

```
Write frontend/src/styles/themes.css and frontend/src/styles/globals.css.

themes.css — define ALL CSS custom properties for both themes:

:root[data-theme="dark"] {
  --surface-base:      #080B14;
  --surface-01:        #0D1220;
  --surface-02:        #121828;
  --surface-03:        #1A2235;
  --surface-04:        #222C40;

  --border-subtle:     rgba(255,255,255,0.06);
  --border-default:    rgba(255,255,255,0.10);
  --border-strong:     rgba(255,255,255,0.18);
  --border-accent:     rgba(99,102,241,0.40);

  --accent-primary:    #6366F1;
  --accent-secondary:  #8B5CF6;
  --accent-tertiary:   #06B6D4;
  --accent-warm:       #F59E0B;
  --accent-danger:     #F43F5E;

  --gradient-hero:     linear-gradient(135deg,#6366F1 0%,#8B5CF6 55%,#06B6D4 100%);
  --gradient-card:     linear-gradient(145deg,rgba(99,102,241,0.07) 0%,rgba(139,92,246,0.04) 100%);
  --gradient-success:  linear-gradient(135deg,#06B6D4,#0891B2);
  --gradient-danger:   linear-gradient(135deg,#F43F5E,#BE123C);
  --gradient-ambient:  radial-gradient(ellipse 80% 60% at 20% 40%,rgba(99,102,241,0.09) 0%,transparent 70%),
                       radial-gradient(ellipse 60% 50% at 80% 70%,rgba(139,92,246,0.07) 0%,transparent 65%);

  --text-primary:      #F1F5F9;
  --text-secondary:    #94A3B8;
  --text-muted:        #475569;
  --text-inverse:      #080B14;

  --shadow-card:       0 1px 3px rgba(0,0,0,0.5),0 4px 16px rgba(0,0,0,0.35);
  --shadow-elevated:   0 4px 6px rgba(0,0,0,0.5),0 12px 40px rgba(0,0,0,0.4);
  --shadow-glow-accent:0 0 0 1px rgba(99,102,241,0.3),0 0 20px rgba(99,102,241,0.18);
}

:root[data-theme="light"] {
  --surface-base:      #F8FAFF;
  --surface-01:        #FFFFFF;
  --surface-02:        #F1F5FB;
  --surface-03:        #E8EFFE;
  --surface-04:        #EEF2FF;

  --border-subtle:     rgba(15,23,42,0.05);
  --border-default:    rgba(15,23,42,0.09);
  --border-strong:     rgba(15,23,42,0.18);
  --border-accent:     rgba(79,70,229,0.30);

  --accent-primary:    #4F46E5;
  --accent-secondary:  #7C3AED;
  --accent-tertiary:   #0891B2;
  --accent-warm:       #D97706;
  --accent-danger:     #E11D48;

  --gradient-hero:     linear-gradient(135deg,#4F46E5 0%,#7C3AED 55%,#0891B2 100%);
  --gradient-card:     linear-gradient(145deg,rgba(79,70,229,0.04) 0%,rgba(124,58,237,0.03) 100%);
  --gradient-success:  linear-gradient(135deg,#0891B2,#0E7490);
  --gradient-danger:   linear-gradient(135deg,#E11D48,#9F1239);
  --gradient-ambient:  radial-gradient(ellipse 80% 60% at 20% 30%,rgba(79,70,229,0.05) 0%,transparent 70%);

  --text-primary:      #0F172A;
  --text-secondary:    #475569;
  --text-muted:        #94A3B8;
  --text-inverse:      #F8FAFF;

  --shadow-card:       0 1px 2px rgba(15,23,42,0.06),0 3px 10px rgba(15,23,42,0.06);
  --shadow-elevated:   0 4px 6px rgba(15,23,42,0.07),0 10px 30px rgba(15,23,42,0.08);
  --shadow-glow-accent:0 0 0 1px rgba(79,70,229,0.2),0 0 16px rgba(79,70,229,0.12);
}

globals.css — include:
  @tailwind base/components/utilities
  @layer base with:
    * { box-sizing: border-box }
    html { scroll-behavior: smooth; -webkit-font-smoothing: antialiased }
    body { background: var(--surface-base); color: var(--text-primary); font-family: Inter, sans-serif }
    :root[data-theme="dark"] body::before {
      content:''; position:fixed; inset:0; pointer-events:none; z-index:0;
      background: var(--gradient-ambient); background-size: 300% 300%;
      animation: ambientDrift 24s ease-in-out infinite;
    }
  All keyframes:
    fadeUp, fadeIn, scaleIn, slideInLeft, slideInRight,
    numberRise, borderGlow, ambientDrift, statusBlink, shimmerSweep
  Custom scrollbar styles (5px, accent color thumb)
  prefers-reduced-motion override block

Show both complete files.
```

---

## STEP 1.4 — Zustand Stores + Utils (15 min)

```
Write these 6 TypeScript utility files for the frontend:

1. frontend/src/store/themeStore.ts
   Zustand store with localStorage persist middleware:
   state: theme: 'dark' | 'light'
   action: toggle() — flips between dark and light
   persist key: 'ecom-theme'

2. frontend/src/store/filterStore.ts
   Zustand store:
   state:
     dateStart: string | null  (ISO date)
     dateEnd:   string | null
     regions:   string[]
     categories: string[]
     subCategories: string[]
     segments:  string[]
   actions:
     setDateStart, setDateEnd, setRegions, setCategories,
     setSubCategories, setSegments, resetFilters()
   
   Computed: toQueryParams() → URLSearchParams string for API calls

3. frontend/src/utils/format.ts
   Export these functions:
   formatCurrency(value: number, compact?: boolean): string
     compact=true → "$2.3M" / "$286K" / "$847"
     compact=false → "$2,297,200"
   formatPct(value: number): string → "12.4%"
   formatDelta(value: number): { text: string, positive: boolean }
     positive → "▲ +8.3%", negative → "▼ -3.1%"
   formatNumber(value: number): string → "5,420"
   formatDate(dateStr: string, format: 'short'|'long'|'month'): string

4. frontend/src/utils/colors.ts
   Export:
   PALETTE_CATEGORY: Record<string, string>  (Technology:#6366F1, OfficeSupplies:#06B6D4, Furniture:#F59E0B)
   PALETTE_SEGMENT: Record<string, string>
   PALETTE_REGION: Record<string, string>
   PALETTE_STATUS: Record<string, string>  (Critical:#F43F5E, LowStock:#F59E0B, Healthy:#06B6D4)
   PALETTE_SERIES: string[]  (6 colors for generic multi-series)
   getCategoryColor(name: string): string  (falls back to first PALETTE_SERIES color)

5. frontend/src/utils/motionVariants.ts
   Export Framer Motion variants:
   pageVariant, cardVariant (custom i: number), numberVariant,
   sidebarItemVariant (custom i: number), tableRowVariant (custom i: number),
   scaleIn, slideInRight, slideInLeft

6. frontend/src/utils/chartConfig.ts
   Export:
   getBaseChartLayout(theme: 'dark'|'light'): recharts layout object
   getAxisStyle(theme): XAxis/YAxis tick, axisLine, tickLine config
   getGridStyle(theme): CartesianGrid stroke, strokeDasharray
   getTooltipStyle(theme): Recharts Tooltip contentStyle, labelStyle

Show all 6 files in full.
```

---

## STEP 1.5 — API Client + Hooks (20 min)

```
Write frontend/src/api/client.ts and all TanStack Query hooks.

client.ts:
  Axios instance with baseURL from import.meta.env.VITE_API_BASE_URL
  Request interceptor: append filter params from filterStore to every request
  Response interceptor: on 503 → toast "Service unavailable. Run train_models.py"
  
  Export typed functions for every API endpoint:
  fetchKPIs(), fetchSalesTrend(period), fetchSalesByCategory(), fetchSalesBySubCategory(),
  fetchSalesBySegment(), fetchTopProducts(n, metric), fetchBottomProducts(n, metric),
  fetchProductProfitability(), fetchCustomerMetrics(), fetchTopCustomers(n),
  fetchCustomerSegments(), fetchRegionSummary(), fetchStateData(region?),
  fetchForecastSales(days), fetchForecastDemand(product, days), fetchForecastProductsList(),
  fetchInventorySummary(), fetchInventoryTable(leadTime), fetchDiscountAnalysis(),
  fetchSeasonality(), fetchFilterOptions()
  
  Each function: include current filter params in request.

One hook file per domain, in frontend/src/hooks/:
  useKPIs.ts → useQuery(['kpis', filterParams], fetchKPIs, staleTime: 30000)
  useSales.ts → useKPIs, useSalesTrend(period), useSalesByCategory, etc.
  useProducts.ts → useTopProducts(n, metric), useBottomProducts, useProfitability
  useCustomers.ts → useCustomerMetrics, useTopCustomers, useCustomerSegments
  useRegions.ts → useRegionSummary, useStateData
  useForecast.ts → useSalesForecast(days), useDemandForecast(product, days), useProductsList
  useInventory.ts → useInventorySummary, useInventoryTable(leadTime)
  useDiscount.ts → useDiscountAnalysis
  useSeasonality.ts → useSeasonality
  useFilters.ts → useFilterOptions (for populating filter dropdowns)

All hooks must:
  - Subscribe to filterStore so they auto-refetch when filters change
  - Return { data, isLoading, isError, error }

Show client.ts in full and all 10 hook files.
```

---

## STEP 1.6 — UI Components ⚡ (35 min)

```
Write all reusable UI components for frontend/src/components/ui/.

KPICard.tsx:
  Props: label, value (string), delta?, deltaPositive?, icon (LucideIcon),
         gradientClass (Tailwind class for top stripe), index (stagger), loading?
  - Uses Framer Motion cardVariant with custom={index}
  - Top stripe: 2px div with gradient background (unique per metric)
  - Value: numberVariant animation
  - Delta: ▲/▼ + text, green/red color
  - Hover: translateY(-2px), border-color → border-accent, shadow-glow-accent
  - Loading: Skeleton overlay (don't render value)
  - Full CSS via Tailwind + CSS variables (no hardcoded hex)

ChartCard.tsx:
  Props: title, subtitle?, children (the chart), insight?, loading?, className?
  - Glass card: bg-[var(--surface-01)], border border-[var(--border-subtle)], rounded-2xl
  - Header: title (type-subtitle weight) + subtitle (text-tx-secondary text-sm)
  - Content: children (chart)
  - Footer: if insight → InsightBlock component
  - Animation: fadeUp, 0.5s, 0.1s delay

DataTable.tsx (TanStack Table v8):
  Props: columns, data, loading?, fileName? (for CSV export)
  - Sortable headers (click to sort, show ChevronUp/Down icon)
  - Alternating rows: odd = surface-01, even = surface-02
  - Hover row: surface-03
  - Pagination: 10 rows, prev/next buttons, page info
  - CSV export button using papaparse (top-right of table header)
  - Negative number detection: if column id contains 'profit' and value < 0 → text-accent-danger
  - Loading: show 5 skeleton rows
  - Empty: show EmptyState component

StatusBadge.tsx:
  Props: status: 'Critical' | 'Low Stock' | 'Healthy'
  - Pill: rounded-full, 11px, 700 weight, letter-spaced, uppercase
  - Critical: bg-rose-500/12 text-rose-400 border border-rose-500/25
    + animated dot (statusBlink, 6px, rounded-full)
  - Low Stock: amber variant (no animation)
  - Healthy: cyan variant (no animation)

EmptyState.tsx:
  Props: message?, actionLabel?, onAction?
  - Centered column: SearchX icon (Lucide, 24px, text-tx-muted), title, message, action button
  - Framer Motion scaleIn variant
  - Dashed border: border-dashed border-[var(--border-default)]
  - Default message: "No data matches these filters"

Skeleton.tsx:
  Props: variant: 'kpi'|'chart'|'table-row'|'text', count?
  - shimmerSweep animation
  - kpi: h-[100px] rounded-2xl
  - chart: h-[320px] rounded-2xl
  - table-row: h-[44px] rounded-lg
  - text: h-[14px] rounded w-3/4

InsightBlock.tsx:
  Props: text: string
  - Left indigo border (3px), bg gradient-card, rounded-xl, italic text-tx-secondary
  - 💡 icon prefix (use Lightbulb from Lucide, not emoji)
  - Only renders if text is non-empty

Button.tsx:
  Props: variant: 'primary'|'ghost'|'danger', size, loading?, icon?, children
  - primary: bg-accent-primary text-white hover:opacity-90
  - ghost: border border-accent-primary text-accent-primary hover:bg-accent-primary/10
  - Loading: spinner icon replaces icon prop

Show all 7 component files in full.
```

---

## STEP 1.7 — App Shell + Navigation ⚡ (30 min)

```
Write the layout components and routing for the frontend.

frontend/src/router.tsx:
  React Router v6 createBrowserRouter with routes for all 10 pages.
  Wrap all routes in AppShell layout component.
  404 → NotFound.tsx

frontend/src/App.tsx:
  - QueryClientProvider (staleTime 30s default, retry 3)
  - BrowserRouter / RouterProvider
  - Read themeStore and apply data-theme attribute to document.documentElement
  - Toaster from react-hot-toast (position: top-right, dark theme styles)

frontend/src/components/layout/AppShell.tsx:
  Desktop (lg+):   flex row — Sidebar (260px fixed) + main content area
  Tablet (md):     flex row — Sidebar icon-only (60px) + main content
  Mobile (<md):    full-width content + TopBar + MobileNav (bottom tab bar)
  
  Main content: bg-[var(--surface-base)], relative z-10
  Page content: max-w-[1400px] mx-auto px-4 md:px-6 py-5
  AnimatePresence wraps Outlet for page transitions

Sidebar.tsx (desktop/tablet):
  - Brand header: gradient text "E-COM INTEL" (Syne 800) + tagline
  - Two nav sections: "ANALYTICS" and "INTELLIGENCE" (section labels: type-tag, text-muted)
  - Nav items: NavItem.tsx component (see below)
  - Filter panel (desktop only, below nav)
  - Bottom: theme toggle button
  - Tablet: icon-only with tooltip on hover
  - Transition: width animates 60px ↔ 260px on md breakpoint

NavItem.tsx:
  Props: to: string, icon: LucideIcon, label: string, index: number
  - Framer Motion sidebarItemVariant with custom={index}
  - isActive from useMatch(to)
  - Active: bg-accent-primary/10, text-accent-primary, border border-accent/20, right bar indicator
  - Active: borderGlow animation
  - Inactive: text-tx-secondary hover:text-tx-primary hover:bg-white/5
  - Tablet: hide label, show icon centered, Radix tooltip with label

TopBar.tsx (mobile + tablet):
  - Hamburger button (opens mobile drawer) on left
  - "E-COM INTEL" brand center
  - Theme toggle on right
  - Filter count badge if any filters active

MobileNav.tsx (bottom tab bar, mobile only, <md):
  5 tabs: Overview | Sales | Products | Inventory | ⋯More
  "More" opens a drawer with remaining nav items
  Active tab: accent-primary color + underline indicator

FilterPanel.tsx:
  Props: mobile?: boolean (bottom sheet if true)
  Desktop: in sidebar, always visible
  Mobile: bottom sheet (slides up 85%, backdrop blur overlay, drag to dismiss)
  
  Sections:
    Date Range: two date inputs (type="date") styled to match theme
    Region: pill buttons (All + 4 regions), multi-select toggle
    Category: Select dropdown (react multiselect or custom) — cascades sub-category
    Sub-Category: Select dropdown (options filtered by selected category)
    Segment: pill buttons
    Reset button: resets filterStore to defaults, shows "Applied: N filters" count badge

Show all 7 layout files in full.
```

---

## STEP 1.8 — Chart Components (25 min)

```
Write reusable chart wrapper components in frontend/src/components/charts/.
All use Recharts + useThemeStore to get current theme for styling.
All use getAxisStyle, getGridStyle, getTooltipStyle from chartConfig.ts.
All use ResponsiveContainer width="100%".

LineChart.tsx:
  Props: data: {date: string, value: number}[], height?, color?, gradientFill?
  - Recharts ComposedChart with Area + Line
  - Area fill: linear gradient from color at 20% opacity → 0%
  - Line: strokeWidth 2, dot={false}
  - XAxis: abbreviated dates
  - YAxis: formatCurrency(v, true) tick formatter
  - Tooltip: custom styled

AreaChart.tsx (for forecast — two series):
  Props: historical: {date,value}[], forecast: {date,value}[], forecastStart: string
  - Historical: solid indigo (#6366F1) area
  - Forecast: dashed cyan (#06B6D4) line with light cyan area
  - ReferenceLine at forecastStart: stroke rgba(255,255,255,0.2), label "Forecast →"
  - Legend: two items

BarChart.tsx:
  Props: data: {name, value, value2?}[], orientation: 'vertical'|'horizontal',
         color?, color2?, height?
  - Horizontal: use BarChart layout="vertical" with YAxis type="category"
  - Supports grouped bars when value2 provided
  - Value labels on bars (LabelList position="right" for horizontal)
  - Bar radius: [4,4,0,0] for vertical, [0,4,4,0] for horizontal

DonutChart.tsx:
  Props: data: {name, value}[], height?, colors?: string[]
  - Recharts PieChart with innerRadius="60%" outerRadius="85%"
  - Center label: total value
  - Legend: right side, custom formatted
  - Tooltip: name + value + percentage

ScatterPlot.tsx:
  Props: data: {x,y,z,name,category}[], height?
  - Recharts ScatterChart
  - x=Sales, y=Profit, z=Quantity (bubble size, ZAxis range=[30,400])
  - Color by category using getCategoryColor
  - ReferenceLine y={0}: dashed, low opacity
  - ReferenceLine x={medianX}: dashed, low opacity
  - Custom tooltip showing name, sales, profit, margin
  - Legend: category colors

HistogramChart.tsx:
  Props: data: {band: string, count: number, avgProfit: number, avgSales: number}[]
  - Grouped bar: avgSales (indigo) + avgProfit (cyan), bar chart
  - Or a simple bar for distribution

All chart components must:
  - Return null if data is empty (parent handles EmptyState)
  - Use type-caption (11px) for all axis ticks
  - Never use hardcoded colors — use PALETTE_ or color props

Show all 6 chart files in full.
```

---

## STEP 1.9 — Python Backend Core ⚡ (35 min)

```
Write the complete Python backend: src/ modules + backend/main.py + key routers.

src/data_loader.py:
  load_raw_data(filepath: str) → pd.DataFrame
    - pd.read_csv, parse_dates=['Order Date','Ship Date']
    - validate all 17 required columns present, else raise ValueError listing missing
  validate_data(df) → dict {passed, issues: list}
  get_data_info(df) → dict {rows, cols, date_range, missing_per_col, duplicates}

src/data_cleaning.py:
  clean_data(df) → pd.DataFrame
    Steps: dedup, date parse+drop NaT, strip strings, fill nulls per strategy,
           clip discount [0,1], drop sales<=0, drop qty<=0, reset_index
  get_cleaning_summary(raw, clean) → dict
  save_cleaned_data(df, path) → None

src/feature_engineering.py:
  add_time_features(df) → df + order_year/month/week/day/dow/quarter/is_weekend
  add_profit_margin(df) → df + profit_margin (handle div-by-zero → 0)
  create_daily_sales(df) → daily df: date, total_sales, total_profit, total_qty, order_count
  add_lag_features(daily_df) → daily_df + lag_1/7/14/30 (shift only, no future data)
  add_rolling_features(daily_df) → daily_df + rolling_mean_7/14/30 (min_periods=1)
  compute_rfm(df, reference_date=None) → customer-level df: recency, frequency, monetary
  run_feature_engineering(df) → (enriched_df, daily_df, rfm_df)

src/analytics.py:
  All functions accept a filtered DataFrame and return a dict or DataFrame.
  calculate_kpis(df) → dict with 8 KPIs + growth_direction
  sales_by_period(df, period='M') → df: date, total_sales
  sales_by_category(df) → df: Category, Revenue, Profit, Quantity, Margin
  sales_by_subcategory(df) → df: Sub-Category, Category, Revenue, Profit, Quantity, Margin
  sales_by_segment(df) → df: Segment, Revenue, Profit, Orders, AOV
  sales_by_region(df) → df: Region, Revenue, Profit, Orders, Customers
  sales_by_state(df) → df: State, Region, Revenue, Profit, Orders
  top_products(df, n=10, metric='Sales') → df (sorted)
  bottom_products(df, n=10, metric='Sales') → df (sorted)
  product_profitability(df) → df: Product, Sales, Profit, Quantity, Margin, Category
  customer_metrics(df) → dict: total, new, returning, avg_spend, avg_frequency, avg_aov
  top_customers(df, n=10) → df: Customer, Segment, Orders, Revenue, Profit, AOV
  discount_analysis(df) → df: band, avg_sales, avg_profit, avg_margin, count
  seasonality_analysis(df) → dict of three dfs: monthly, weekly, by_dow

backend/main.py:
  - FastAPI app with CORS for ["http://localhost:5173","http://localhost:3000"]
  - Module-level: _df: pd.DataFrame = None
  - @app.on_event("startup"):
      load cleaned_sales.csv → add_time_features + add_profit_margin → store in _df
      log f"✅ Backend ready. {len(_df)} rows loaded."
      if file missing: log warning, _df stays None
  - get_df() dependency: returns _df, raises 503 if None
  - apply_filters(df, start, end, region, category, sub_category, segment) function
  - Include all routers
  - @app.get("/health") → {"status": "ok", "rows": len(_df)}

backend/routers/kpis.py:
  GET /api/kpis with all filter params
  calls apply_filters → calculate_kpis → return KPIsResponse (Pydantic)

backend/routers/sales.py:
  GET /api/sales/trend?period=M|W|D
  GET /api/sales/by-category
  GET /api/sales/by-subcategory
  GET /api/sales/by-segment

backend/routers/products.py:
  GET /api/products/top?n=10&metric=Sales
  GET /api/products/bottom?n=10&metric=Sales
  GET /api/products/profitability

backend/routers/customers.py:
  GET /api/customers/metrics
  GET /api/customers/top?n=10

backend/routers/regions.py:
  GET /api/regions/summary
  GET /api/regions/states?region=

backend/routers/filters.py:
  GET /api/filters/options → {years, regions, categories, subcategories, segments, products}

backend/schemas/responses.py:
  Pydantic v2 models for every response type.
  Use model_config = ConfigDict(populate_by_name=True)
  All float fields: handle None (NaN → null in JSON)

Show all files in full. For long files, show key sections with comments.
```

---

## STEP 1.10 — Phase 1 Dashboard Pages ⚡ (45 min)

```
Write all 7 Phase 1 React pages. Each uses hooks from hooks/, components from ui/ and charts/.

frontend/src/pages/Overview.tsx:
  Uses: useKPIs, useSalesTrend, useTopProducts, useInventorySummary (stub)
  
  - Page header: "Good morning." (Syne 800, 36px) + subtitle with filter summary
  - KPI grid: 4 columns on xl, 2 on sm
    Row 1: Revenue (gradient-hero stripe), Profit (success stripe), Orders (indigo), Customers (amber)
    Row 2: Units (cyan), AOV (violet→indigo), Margin (success), Growth (dynamic)
    Each is KPICard with correct icon and gradient class
  - Sales trend: ChartCard wrapping LineChart + period selector pills [D/W/M]
  - Two columns:
    Left: "Top Products" ChartCard with compact 5-row DataTable
    Right: "Inventory Snapshot" ChartCard with 3 status counts (skeleton if no data)
  - All Framer Motion: page uses pageVariant, KPI rows use cardVariant stagger

Sales.tsx:
  Uses: useSalesTrend, useSalesByCategory, useSalesBySubCategory, useSalesBySegment
  
  - Period selector at top: pills Daily/Weekly/Monthly
  - Full-width: LineChart for sales trend
  - Two col: BarChart (category, horizontal) + DonutChart (segment)
  - Full-width: BarChart grouped (subcategory, revenue+profit)
  - Two col: MoM growth KPI card + YoY growth KPI card (mini versions)
  - InsightBlock computed from top category

Products.tsx:
  Uses: useTopProducts, useBottomProducts, useProfitability
  
  - Tabs: [🏆 Top] [📉 Under] [📊 Map]
  - Top tab: metric pills [Revenue/Profit/Quantity] + BarChart horizontal + DataTable
  - Under tab: BarChart + DataTable, negative profit in danger color
  - Map tab: ScatterPlot + InsightBlock about loss-making products

Customers.tsx (Phase 1 — Phase 2 adds segmentation below):
  Uses: useCustomerMetrics, useTopCustomers
  
  - 5 mini-KPI cards: Total, New, Returning, Avg Spend, Avg Frequency
  - Top customers DataTable (sortable by Revenue)
  - Two col: BarChart (revenue by segment) + BarChart (AOV by segment)
  - DonutChart: segment share

Regions.tsx:
  Uses: useRegionSummary, useStateData
  
  - 4 region KPI cards (Revenue per region)
  - Two col: BarChart (revenue by region) + BarChart (profit by region)
  - Region selector: pill buttons → updates state chart below
  - State bar chart for selected region
  - DataTable: all states

Discounts.tsx:
  Uses: useDiscountAnalysis
  
  - HistogramChart: discount distribution
  - Two col: BarChart (avg profit by band) + BarChart (avg sales by band)
  - DataTable: band, avg_sales, avg_profit, avg_margin, count
  - InsightBlock: highest and lowest margin band

Seasonality.tsx:
  Uses: useSeasonality
  
  - BarChart: avg sales by month (1-12, labeled Jan-Dec)
  - Two col: BarChart (avg sales by day of week) + BarChart (revenue by quarter)
  - InsightBlock: peak month + peak quarter

All pages:
  - motion.div with pageVariant at root
  - Handle isLoading with skeletons
  - Handle empty data with EmptyState
  - Consistent header: page title (Syne 700, 24px) + subtitle

Show all 7 page files.
```

---

## STEP 1.11 — Backend Discount + Seasonality + Wiring (20 min)

```
Complete the remaining Phase 1 backend pieces.

Write backend/routers/discount.py:
  GET /api/discount/analysis
  Create bands using pd.cut on Discount column × 100:
  [0-10), [10-20), [20-30), [30-40), [40+]
  For each band: avg_sales, avg_profit, avg_margin, order_count
  Return sorted by band.

Write backend/routers/seasonality.py:
  GET /api/seasonality
  Return:
    monthly: [{month:1, month_name:"Jan", avg_sales, total_sales},...] for 1-12
    by_dow: [{dow:0, day_name:"Mon", avg_sales, total_sales},...] for 0-6
    quarterly: [{quarter:1, label:"Q1", revenue},...] for 1-4

Write backend/routers/filters.py:
  GET /api/filters/options
  Return from the full unfiltered _df:
    years: sorted unique years from Order Date
    regions: sorted unique Region values
    categories: sorted unique Category values
    subcategories: {category: [sub_categories]} dict
    segments: sorted unique Segment values
    products: sorted top-200 products by Sales (for the product filter)

Update backend/main.py to include all 10 routers:
  from backend.routers import kpis, sales, products, customers, regions,
                               forecast, inventory, discount, seasonality, filters
  app.include_router(kpis.router, prefix="/api")
  (repeat for all)

Write frontend/src/hooks/useDiscount.ts and useSeasonality.ts
  calling fetchDiscountAnalysis() and fetchSeasonality() with staleTime 60000

Write frontend/src/pages/NotFound.tsx:
  Centered: 404, "Page not found", link back to Overview

Show all files.
```

---

## DAY 1 END CHECKPOINT

By end of Day 1 you should have:
✅ Full folder structure  
✅ React app runs: `npm run dev` → working UI  
✅ FastAPI runs: `uvicorn backend.main:app --reload`  
✅ All 8 KPIs display correctly  
✅ All Phase 1 pages navigate and render  
✅ Dark/light toggle works  
✅ Responsive on mobile (360px), tablet, desktop  
✅ Global filters update all pages  
✅ CSV export working on all tables  
✅ Animations working + respects prefers-reduced-motion  

---
---

# DAY 2 — Machine Learning + Phase 2 Features + Tests + Docs

**Goal by end of Day 2:** All ML models trained, Phase 2 pages live, tests pass, docs complete.

---

## STEP 2.1 — Sales Forecasting Model ⚡ (45 min)

```
Write src/forecasting.py — the complete sales forecasting module.

CRITICAL RULE: No data leakage. All features use only past data.

Functions:

prepare_sales_features(daily_df):
  Input: daily df with total_sales + date index
  Add: year, month, week, dow, quarter, is_weekend from date
  Features list: [year, month, week, dow, quarter, is_weekend,
                  lag_1, lag_7, lag_14, lag_30,
                  rolling_mean_7, rolling_mean_14, rolling_mean_30]
  Drop first 30 rows (NaN from lags)
  Return: X (DataFrame), y (Series), dates (DatetimeIndex)

time_based_split(X, y, dates, val_size=0.15, test_size=0.15):
  Sort by dates (assert already sorted)
  n = len(X)
  train_end = int(n * (1 - val_size - test_size))
  val_end   = int(n * (1 - test_size))
  Return: X_train, X_val, X_test, y_train, y_val, y_test
  NO SHUFFLING ANYWHERE.

evaluate_metrics(y_true, y_pred) → dict {MAE, RMSE, R2}:
  Use sklearn.metrics.mean_absolute_error, mean_squared_error (squared=False), r2_score

baseline_predict(y_train, n_periods):
  Baseline = rolling mean of last 7 training values
  Return: array of length n_periods (constant value)

train_all_models(X_train, y_train, X_val, y_val):
  Train:
    1. Baseline: baseline_predict(y_train, len(y_val))
    2. LinearRegression(). fit/predict
    3. RandomForestRegressor(n_estimators=100, random_state=42). fit/predict
    4. GradientBoostingRegressor(n_estimators=100, random_state=42). fit/predict
    5. Try XGBRegressor(n_estimators=100, random_state=42) — catch ImportError
  Return dict: {model_name: {model_or_none, val_preds, metrics}}

select_best_model(results_dict):
  Best = lowest validation RMSE.
  Print comparison table to console.
  Return: (best_name, best_model_or_none)

generate_forecast_iterative(model, last_known_df, n_days):
  last_known_df: the last 30+ rows of the feature df (to extract lag/rolling values)
  For each future day:
    Build next row features (time features from date + rolling lags from predictions so far)
    Predict using model
    Append to prediction list
    Update lag/rolling buffers
  Return: pd.DataFrame {date, predicted_sales}

save_sales_models(results_dict, best_name, output_dir='models/'):
  Save best model as: models/sales_forecasting_model.pkl
  Save model names/metrics as: models/sales_model_comparison.json
  Use joblib.dump

load_sales_model(path='models/sales_forecasting_model.pkl'):
  Return model or None if not found.

run_sales_forecasting(daily_df):
  1. prepare_sales_features
  2. time_based_split
  3. train_all_models
  4. select_best_model
  5. generate_forecast_iterative for 7 and 30 days
  6. save_sales_models
  7. return: (model_comparison_df, forecast_7d, forecast_30d, best_model_name, val_metrics)

Document all functions. Set random_state=42 everywhere.
Show full file.
```

---

## STEP 2.2 — Demand + Segmentation + Inventory ⚡ (40 min)

```
Write three remaining Python modules.

--- Add to src/forecasting.py (demand forecasting section) ---

create_product_daily_demand(df, product_name):
  Filter df to product, aggregate Quantity by date, fill missing dates with 0
  Return: daily df with date index and 'quantity' column

prepare_demand_features(product_daily_df):
  Same feature set as sales but on quantity column
  If len < 50: return None, None, None (log warning)

train_demand_model(X_train, y_train):
  RandomForestRegressor(n_estimators=100, random_state=42)
  Return fitted model

forecast_product_demand(df, product_name, n_days=30):
  Full pipeline: create_daily → prepare_features → split 80/20 → train → evaluate → forecast
  MAPE: only on non-zero actuals (if all zero: return MAE/RMSE only, mape=None)
  Return: (forecast_df, metrics_dict) or (None, None) if insufficient data

forecast_all_products(df, top_n=20):
  Get top_n products by total Quantity
  Run forecast_product_demand for each
  Collect: Product Name, 7d_forecast, 30d_forecast, MAE, RMSE, skipped
  Save to outputs/demand_forecast.csv
  Return: summary_df

--- src/segmentation.py ---

compute_rfm(df, reference_date=None) → customer rfm df (same as feature_engineering but standalone)

scale_rfm(rfm_df):
  StandardScaler fit on [recency, frequency, monetary]
  Return (scaled_array, scaler)

find_optimal_k(scaled_array, k_range=range(2,9)):
  Compute inertia + silhouette for each k
  Return: (inertia_list, silhouette_list, optimal_k)
  optimal_k = k with highest silhouette score (k ≥ 2)
  Print results table.

fit_kmeans(scaled_array, n_clusters, random_state=42):
  Return (kmeans_model, labels_array)

assign_segment_labels(rfm_df, labels):
  Add 'cluster' column
  Compute per-cluster centroid means for R, F, M
  Apply rules:
    lowest recency + highest monetary + highest frequency → "High Value"
    high frequency + medium monetary + low/medium recency → "Loyal"
    lowest recency_days + lowest frequency (new) → "New Customers"
    highest recency_days (haven't bought in longest) + above-avg historical frequency → "At Risk"
    remainder → "Low Value"
  Return rfm_df with 'segment_label' column
  DOCUMENT: "Labels are interpretive — based on centroid analysis."

get_segment_summary(rfm_df) → grouped df: label, count, avg_r, avg_f, avg_m, total_revenue

run_segmentation(df):
  Full pipeline → save models/scaler.pkl + models/segmentation_model.pkl
  Save outputs/customer_segments.csv
  Return (rfm_labeled, summary, optimal_k)

reduce_to_2d(scaled_array):
  PCA(n_components=2) → return 2-col array for scatter plot

--- src/inventory.py ---

simulate_current_stock(product_stats_df, random_seed=42):
  product_stats_df: product, avg_daily_demand, std_daily_demand
  current_stock = int(avg_daily_demand × uniform(0.5, 3.0)) per product (seeded)
  Return df with current_stock added

compute_safety_stock(avg_daily_demand, std_daily_demand, lead_time=7, z=1.65):
  = z × sqrt(lead_time) × std_daily_demand
  If std == 0: use 1.5 × avg_daily_demand
  Return: int

compute_reorder_point(avg_daily_demand, lead_time=7, safety_stock=0):
  = int(avg_daily_demand × lead_time) + safety_stock

classify_stock_status(current_stock, safety_stock, reorder_point):
  "Critical" if current < safety_stock
  "Low Stock" if current < reorder_point
  "Healthy" otherwise

compute_reorder_qty(current_stock, forecast_30d, safety_stock):
  = max(0, int(forecast_30d - current_stock + safety_stock))

generate_inventory_report(df, demand_forecast_df, lead_time=7):
  For each product in demand_forecast_df:
    get avg/std daily demand from df
    simulate_current_stock
    compute_safety_stock, reorder_point, status, reorder_qty
  Return sorted df (Critical first, then Low, then Healthy)
  Save outputs/inventory_recommendations.csv

DOCUMENT all formulas and simulation disclosure.
Show all three files in full.
```

---

## STEP 2.3 — train_models.py + Phase 2 Backend (25 min)

```
Write train_models.py and Phase 2 FastAPI routers.

train_models.py (root level):
  Print banner: "🚀 E-Commerce Intelligence — Model Training"
  
  Step 1: Load data
    If cleaned_sales.csv missing: run cleaning pipeline first
    Load + run feature engineering
    Print: "✅ Data loaded: X rows"
  
  Step 2: Sales Forecasting
    Time it. Run run_sales_forecasting(daily_df).
    Print model comparison table (aligned columns).
    Print: "✅ Best model: {name} | RMSE: {value}"
    Save forecast CSVs.
  
  Step 3: Demand Forecasting
    Time it. Run forecast_all_products(df, top_n=20).
    Print: X products forecasted, Y skipped (insufficient data)
  
  Step 4: Customer Segmentation
    Time it. Run run_segmentation(df).
    Print: "✅ Optimal k={k}" + segment summary table
  
  Step 5: Inventory Report
    Load demand_forecast.csv. Run generate_inventory_report.
    Print: "🔴 Critical: X | 🟡 Low: X | 🟢 Healthy: X"
  
  Each step: try/except — print error + continue to next step.
  Final summary: "✅ Models saved to models/ | ✅ Outputs saved to outputs/"
  "Run: uvicorn backend.main:app --reload && cd frontend && npm run dev"

backend/routers/forecast.py:
  On startup, load models + forecasts from disk. If missing → return 503.
  
  GET /api/forecast/products-list
    Return list of products with sufficient data (from demand_forecast.csv)
  
  GET /api/forecast/sales?days=7|30
    Load sales_forecast.csv + model_comparison.json
    Load historical sales (last 90 days from cleaned_sales.csv)
    Return: {model_name, mae, rmse, r2, historical: [...], forecast: [...], model_comparison: [...]}
    If models missing: 503
  
  GET /api/forecast/demand?product=NAME&days=7|30
    Load demand_forecast.csv, filter to product
    If product not found or skipped: return {insufficient_data: true}
    Return: {product_name, forecast: [...], mae, rmse}

backend/routers/inventory.py:
  GET /api/inventory/summary
    Load inventory_recommendations.csv
    Return: {disclaimer: "SIMULATED...", critical, low_stock, healthy, total}
  
  GET /api/inventory/table?lead_time=7
    If lead_time != 7: regenerate report with new lead_time (on-the-fly, fast)
    Else: load from CSV
    Return: {disclaimer, summary, products: [...]}

backend/routers/customers.py (add segment endpoints):
  GET /api/customers/segments
    Load customer_segments.csv
    Return segment summary
  
  GET /api/customers/rfm
    Return full RFM data + PCA coords for scatter plot
    If model missing: 503 with message

Show all files.
```

---

## STEP 2.4 — Phase 2 Frontend Pages ⚡ (50 min)

```
Write the Phase 2 dashboard pages.

frontend/src/pages/Forecasting.tsx:
  Uses: useSalesForecast(days)
  
  Top: horizon pills [7 Days] [30 Days] — controls days param
  
  Mini-metrics row (4 small KPI cards, smaller than main KPIs):
    Model name | MAE: $X | RMSE: $X | R²: 0.XX
  
  Full-width: AreaChart (historical + forecast, two series)
    Historical area: indigo, solid
    Forecast line: cyan, dashed + light fill
    Divider ReferenceLine with "Forecast →" label
  
  Two col:
    Left: Model Comparison table (4 rows + optional XGBoost)
      Best model row: border border-accent-primary/40 + bg-accent-primary/5
      Columns: Model | MAE | RMSE | R²
    Right: Forecast Data table (Date | Predicted Sales)
      Download CSV button
  
  If models missing: full-section message with run instructions

frontend/src/pages/DemandForecast.tsx:
  Uses: useProductsList, useDemandForecast(selectedProduct, days)
  
  - Product selector: searchable dropdown with all forecasted products
    Products with insufficient_data: shown with "(insufficient data)" suffix, disabled
  - Horizon pills: [7 Days] [30 Days]
  - If product selected + has data:
    AreaChart: historical daily quantity + forecast
    Two col: 7-day forecast table | 30-day forecast table
    Model metrics: MAE / RMSE (no R² for demand, mention it)
    Download Forecast CSV
  - If insufficient data: EmptyState with explanation
  - If no product selected: EmptyState "Select a product above"

frontend/src/pages/Inventory.tsx:
  Uses: useInventorySummary, useInventoryTable(leadTime)
  
  - Disclaimer banner: amber, ⚠️ icon + text about simulation
  - Status summary: 3 clickable badge-pills
    Click "Critical" → filters table to Critical only (local state, not API filter)
    
  - Lead time slider: 3|5|7|10|14 days → refetch inventory with new lead_time param
  
  - DataTable with columns: Product | Stock | Avg Daily | 7d | 30d | Status | Reorder Qty
    Status: StatusBadge component (Critical blinks)
    Reorder Qty: bold accent-primary if > 0, "—" if 0
    Sort default: Critical first (sort by status order in data)
    Download CSV
  
  - Expandable row (click product row):
    Shows detail panel below row:
      Stock vs Reorder Point: progress bar visualization
        - Background: full bar = reorder_point
        - Fill: current_stock (red if below safety, amber if below reorder, green if above)
      Formula breakdown: "Safety Stock = 1.65 × √7 × {std} = {value}"
      Recommended order box: "Order {qty} units" button (ghost, no real action)

Update frontend/src/pages/Customers.tsx (add segmentation section):
  Below existing Phase 1 content, add:
  
  SEGMENTATION section header: "Customer Segments"
  
  If segments data available:
    5 segment summary cards (or however many k produced):
      Card: segment label | X customers | Avg recency | Avg spend
      Border color per segment: High Value=indigo, Loyal=violet, New=cyan, At Risk=amber, Low=muted
    
    Three-col: Recency hist | Frequency hist | Monetary hist
      Each: BarChart with bars colored by segment (stacked or grouped, whichever is clearer)
    
    PCA Scatter: uses ScatterPlot component (x=pca1, y=pca2, color=segment)
      Custom tooltip: Customer ID, Segment, Recency, Frequency, Monetary
    
    DataTable: customer segments (Customer ID, Segment, R, F, M, Total Revenue)
    Download CSV
  
  If no segments: section shows message "Run train_models.py to generate segments"

Show all 4 files (Forecasting, DemandForecast, Inventory, updated Customers).
```

---

## STEP 2.5 — Backend Tests (20 min)

```
Write pytest tests for the data science modules.

tests/test_cleaning.py:
  Use a minimal DataFrame factory (10 rows with known values) for each test.

  test_remove_duplicates:
    Create 5 rows where 2 are identical. After clean_data(), assert only 4 rows.
  
  test_date_parsing:
    Create rows with valid dates and one invalid ("not-a-date"). 
    After clean_data(), assert Order Date dtype is datetime64 and invalid row removed.
  
  test_negative_sales_removed:
    Create rows with Sales=-100, Sales=0, Sales=50.
    After clean_data(), assert only Sales=50 remains.
  
  test_discount_clipped:
    Create rows with Discount=1.5 and Discount=-0.2.
    After clean_data(), assert all Discount values in [0.0, 1.0].
  
  test_null_sales_filled:
    Create row with Sales=NaN. After clean_data(), assert no NaN in Sales.
  
  test_cleaning_summary_keys:
    Assert get_cleaning_summary() returns dict with keys:
    rows_before, rows_after, rows_removed, duplicates_removed

tests/test_features.py:
  test_time_features_columns:
    After add_time_features(df), assert all of:
    order_year, order_month, order_week, order_dow, order_quarter, is_weekend
    are columns in df.
  
  test_profit_margin_formula:
    Row: Sales=100, Profit=25. After add_profit_margin(), assert profit_margin==25.0
  
  test_profit_margin_zero_sales:
    Row: Sales=0, Profit=0. After add_profit_margin(), no ZeroDivisionError, profit_margin==0.
  
  test_lag_first_row_is_nan:
    Create 35-row daily df. After add_lag_features(), assert pd.isna(df['lag_1'].iloc[0])
  
  test_lag_7_row_6_is_nan:
    After add_lag_features(), assert pd.isna(df['lag_7'].iloc[6])
  
  test_rolling_no_future_data:
    After add_rolling_features(), row N's rolling_mean_7 equals mean of rows N-7 to N-1.
    Verify for row 10 manually.
  
  test_rfm_frequency:
    3 customers: A has 3 orders, B has 1 order, C has 5 orders.
    After compute_rfm(), assert frequency['A']==3, frequency['C']==5.
  
  test_rfm_monetary:
    Customer A: 2 orders totaling $200. After compute_rfm(), assert monetary['A']==200.

tests/test_models.py:
  test_evaluate_metrics_perfect:
    y_true=[1,2,3,4,5], y_pred=same. Assert MAE==0, RMSE==0, R2==1.0
  
  test_evaluate_metrics_known:
    y_true=[0,0,0,0], y_pred=[2,2,2,2]. Assert MAE==2.0, RMSE==2.0
  
  test_reorder_point_formula:
    avg=10, lead_time=7, safety=20. Assert compute_reorder_point(10,7,20)==90
  
  test_stock_status_critical:
    current=5, safety=20, reorder=90. Assert classify_stock_status(5,20,90)=="Critical"
  
  test_stock_status_low:
    current=50, safety=20, reorder=90. Assert result=="Low Stock"
  
  test_stock_status_healthy:
    current=200, safety=20, reorder=90. Assert result=="Healthy"
  
  test_reorder_qty_positive:
    current=35, forecast_30d=127, safety=20. Assert compute_reorder_qty(35,127,20)==112
  
  test_reorder_qty_no_action:
    current=500, forecast_30d=30, safety=20. Assert compute_reorder_qty(500,30,20)==0

Run with: pytest tests/ -v
Show all 3 test files in full.
```

---

## STEP 2.6 — README + Business Report (25 min)

```
Write two documentation files.

README.md:
  # E-Commerce Sales & Demand Intelligence System
  
  Brief badges row: Python 3.11+ | React 18 | FastAPI | TypeScript
  
  ## Overview
  One paragraph: what the system does, who it's for, why it exists.
  
  ## Screenshots
  [placeholder: add your own screenshots]
  
  ## Features
  ### Phase 1 — Business Analytics
  Bullet list of all Phase 1 pages and what they show.
  
  ### Phase 2 — ML & Intelligence
  Sales forecasting, demand forecasting, customer segmentation,
  inventory intelligence, discount analysis, seasonality.
  
  ## Technology Stack
  Table: Frontend / Backend / Data Science / Tooling
  
  ## Project Architecture
  Show the folder tree (abbreviated, 2 levels deep).
  
  ## Machine Learning
  Subsections:
  - Sales Forecasting: models compared, validation approach, features, metrics
  - Demand Forecasting: per-product, minimum data requirement, metrics
  - Customer Segmentation: RFM, KMeans, how k was chosen, how labels were assigned
  - Inventory Intelligence: simulation disclosure + formula documentation
  
  ## How to Run
  
  ### Prerequisites
  Python 3.11+, Node 18+
  
  ### Setup
  ```bash
  # Clone + backend
  git clone <repo>
  cd ecommerce-sales-demand-intelligence
  python -m venv venv
  source venv/bin/activate   # Windows: venv\Scripts\activate
  pip install -r requirements.txt
  
  # Place dataset
  cp your-data.csv data/raw/ecommerce_sales.csv
  
  # Train models (first time only, ~2-5 minutes)
  python train_models.py
  
  # Start backend
  uvicorn backend.main:app --reload --port 8000
  
  # Frontend (new terminal)
  cd frontend
  npm install
  npm run dev
  # Open http://localhost:5173
  ```
  
  ### Run Tests
  ```bash
  pytest tests/ -v
  ```
  
  ## Business Questions Answered
  Numbered list of all 10 questions from the spec.
  
  ## Important Notes
  - Inventory is SIMULATED — not real stock data
  - No data leakage in any model (chronological splits only)
  - random_state=42 throughout
  - Phase 3 features are NOT implemented
  
  ## Limitations
  - Demand forecasting requires ≥50 daily observations per product
  - Sales forecasting assumes approximately stationary patterns
  - Inventory simulation uses seeded random stock levels
  - No real-time data — batch CSV only

reports/business_insights_report.md:
  # Business Insights Report
  ## E-Commerce Sales & Demand Intelligence System
  
  All 18 sections from the spec (Executive Summary through Conclusion).
  For each section that requires real data values, use [INSERT VALUE] placeholders
  but write the surrounding narrative and structure completely.
  
  Example for section 6 (Sales Insights):
  "Revenue peaked in [PEAK_MONTH] at $[PEAK_VALUE]. The Technology category leads 
  at [X]% of total revenue, generating $[VALUE]. The lowest-revenue month was 
  [LOW_MONTH], suggesting a [SEASONAL_PATTERN] seasonality pattern."
  
  Section 16 (Business Recommendations) must contain at least 5 specific
  recommendation templates, e.g.:
  "1. Restock [PRODUCT_CATEGORY] immediately — forecasted 30-day demand of [X] units 
      exceeds current simulated stock by [Y] units."
  
  Section 17 (Limitations) must clearly state:
  - Inventory simulation disclosure
  - Demand model minimum data requirement
  - Forecasting stationarity assumption
  - No real-time data

Show both files in full.
```

---

## STEP 2.7 — Frontend Tests + Final Polish (20 min)

```
Write frontend unit tests and apply final UI polish.

frontend/src/utils/__tests__/format.test.ts (vitest):
  test formatCurrency compact: formatCurrency(2297200, true) === "$2.3M"
  test formatCurrency compact K: formatCurrency(286000, true) === "$286K"
  test formatCurrency full: formatCurrency(1234, false) === "$1,234"
  test formatPct: formatPct(12.47) === "12.5%"
  test formatDelta positive: formatDelta(8.3).text === "▲ +8.3%" and .positive === true
  test formatDelta negative: formatDelta(-3.1).positive === false

frontend/src/components/ui/__tests__/KPICard.test.tsx (vitest + testing-library):
  test renders label and value
  test shows skeleton when loading=true
  test applies correct aria-label on icon

frontend/src/components/ui/__tests__/EmptyState.test.tsx:
  test renders default message
  test calls onAction when button clicked

Final polish — apply these to existing files:

1. In frontend/src/components/ui/DataTable.tsx:
   - Add a search input at top of table (local filter, client-side)
   - Highlight search term in matching cells
   - Show "X of Y results" when filtering

2. In frontend/src/pages/Overview.tsx:
   - Add filter summary line: "Showing {n} orders · {start} to {end} · {regions or 'All regions'}"
   - If ALL filters are at defaults, show: "Showing full dataset · {date_range}"

3. In frontend/src/components/layout/Sidebar.tsx:
   - Add footer: version string "v1.0 · Phase 1 & 2" in text-muted, very small

4. In backend/main.py:
   - Add @app.get("/api/health") → {"status": "ok", "rows": len(_df), "models_loaded": list(models.keys())}
   - Add exception handler for 500 errors → return {"error": "internal", "detail": str(exc)}

5. In frontend/src/App.tsx:
   - On mount, call /api/health. If fails → show a toast "Backend not running — start uvicorn first"
   - If models_loaded is empty → show a toast "Models not trained — run train_models.py"

Show all test files and the 5 polish changes.
```

---

## DAY 2 END CHECKPOINT

✅ `python train_models.py` completes, all models saved  
✅ All Phase 2 pages render with real ML data  
✅ Sales forecast chart shows historical + forecast regions  
✅ Demand forecast per-product works  
✅ Customer segmentation shows RFM segment cards + PCA scatter  
✅ Inventory table with status badges + expandable rows  
✅ Lead time slider updates inventory  
✅ `pytest tests/ -v` — all tests pass  
✅ Health check on startup with toast feedback  
✅ README.md complete  
✅ reports/business_insights_report.md complete  
✅ App fully responsive on 360px mobile  
✅ No data leakage anywhere  

---

## Quick Reference Table

| Step | Task | Time |
|---|---|---|
| **DAY 1** | | |
| 1.1 | Project scaffolding | 10 min |
| 1.2 | Frontend init + config files | 15 min |
| 1.3 | CSS design system (themes + globals) | 20 min |
| 1.4 | Zustand stores + utils | 15 min |
| 1.5 | API client + all hooks | 20 min |
| 1.6 ⚡ | UI components (7 files) | 35 min |
| 1.7 ⚡ | App shell + navigation | 30 min |
| 1.8 | Chart components | 25 min |
| 1.9 ⚡ | Python backend core | 35 min |
| 1.10 ⚡ | Phase 1 pages (7 files) | 45 min |
| 1.11 | Discount + seasonality backend wiring | 20 min |
| **Total Day 1** | | **~5.5 hrs** |
| **DAY 2** | | |
| 2.1 ⚡ | Sales forecasting model | 45 min |
| 2.2 ⚡ | Demand + segmentation + inventory | 40 min |
| 2.3 | train_models.py + Phase 2 backend | 25 min |
| 2.4 ⚡ | Phase 2 frontend pages | 50 min |
| 2.5 | Backend tests | 20 min |
| 2.6 | README + business report | 25 min |
| 2.7 | Frontend tests + final polish | 20 min |
| **Total Day 2** | | **~3.75 hrs** |
| **Grand Total** | | **~9.25 hrs** |
