# design.md — Premium Design System
## E-Commerce Sales & Demand Intelligence System

---

## Design Direction

**"Obsidian Commerce"** — The interface takes visual cues from professional trading terminals and modern fintech products (Vercel, Linear, Stripe Dashboard). The signature is a **depth-first dark mode** where data floats on layered surfaces — each panel a slightly lighter shade of near-black, with a single electric indigo-to-violet gradient that appears only on data that matters: growing metrics, active states, and the hero KPI. Light mode inverts this to layered whites with the same indigo accent family.

The aesthetic risk: **the background is never flat**. A very slow (24s), very subtle radial gradient breathes behind all content in dark mode, making the dashboard feel alive without being distracting. In light mode this becomes a soft blue-white field — calm, not clinical.

Typography pairs **Inter** (body, data, UI labels) with **Syne** (display headings only — used sparingly). Syne's geometric weight gives the page title and hero KPI a quality that reads as intentional, not default.

---

## Color Tokens

### Dark Theme — "Obsidian"

```
--surface-base:       #080B14    deepest layer — page background
--surface-01:         #0D1220    card base
--surface-02:         #121828    elevated card / panel
--surface-03:         #1A2235    hover state / selected row
--surface-04:         #222C40    input fields, code blocks

--border-subtle:      rgba(255,255,255, 0.06)
--border-default:     rgba(255,255,255, 0.10)
--border-strong:      rgba(255,255,255, 0.18)
--border-accent:      rgba(99, 102, 241, 0.40)   indigo glow edge

--accent-primary:     #6366F1    indigo-500 — main accent
--accent-secondary:   #8B5CF6    violet-500 — secondary / gradients
--accent-tertiary:    #06B6D4    cyan-500 — positive data, healthy
--accent-warm:        #F59E0B    amber-500 — warning, moderate
--accent-danger:      #F43F5E    rose-500 — loss, critical, negative

--gradient-hero:      linear-gradient(135deg, #6366F1 0%, #8B5CF6 55%, #06B6D4 100%)
--gradient-card:      linear-gradient(145deg, rgba(99,102,241,0.07) 0%, rgba(139,92,246,0.04) 100%)
--gradient-success:   linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)
--gradient-danger:    linear-gradient(135deg, #F43F5E 0%, #BE123C 100%)
--gradient-ambient:   radial-gradient(ellipse 80% 60% at 20% 40%,
                        rgba(99,102,241,0.09) 0%, transparent 70%),
                      radial-gradient(ellipse 60% 50% at 80% 70%,
                        rgba(139,92,246,0.07) 0%, transparent 65%)

--text-primary:       #F1F5F9    slate-100
--text-secondary:     #94A3B8    slate-400
--text-muted:         #475569    slate-600
--text-inverse:       #080B14

--shadow-card:        0 1px 3px rgba(0,0,0,0.5), 0 4px 16px rgba(0,0,0,0.35)
--shadow-elevated:    0 4px 6px rgba(0,0,0,0.5), 0 12px 40px rgba(0,0,0,0.4)
--shadow-glow-accent: 0 0 0 1px rgba(99,102,241,0.3),
                      0 0 20px rgba(99,102,241,0.18),
                      0 0 60px rgba(99,102,241,0.08)
```

### Light Theme — "Quartz"

```
--surface-base:       #F8FAFF    pale blue-white
--surface-01:         #FFFFFF    card base
--surface-02:         #F1F5FB    elevated / panel
--surface-03:         #E8EFFE    hover state / selected row
--surface-04:         #EEF2FF    input fields

--border-subtle:      rgba(15,23,42, 0.05)
--border-default:     rgba(15,23,42, 0.09)
--border-strong:      rgba(15,23,42, 0.18)
--border-accent:      rgba(79,70,229, 0.30)

--accent-primary:     #4F46E5    indigo-600
--accent-secondary:   #7C3AED    violet-600
--accent-tertiary:    #0891B2    cyan-600
--accent-warm:        #D97706    amber-600
--accent-danger:      #E11D48    rose-600

--gradient-hero:      linear-gradient(135deg, #4F46E5 0%, #7C3AED 55%, #0891B2 100%)
--gradient-card:      linear-gradient(145deg, rgba(79,70,229,0.04) 0%, rgba(124,58,237,0.03) 100%)
--gradient-ambient:   radial-gradient(ellipse 80% 60% at 20% 30%,
                        rgba(79,70,229,0.05) 0%, transparent 70%)

--text-primary:       #0F172A    slate-900
--text-secondary:     #475569    slate-600
--text-muted:         #94A3B8    slate-400
--text-inverse:       #F8FAFF

--shadow-card:        0 1px 2px rgba(15,23,42,0.06), 0 3px 10px rgba(15,23,42,0.06)
--shadow-elevated:    0 4px 6px rgba(15,23,42,0.07), 0 10px 30px rgba(15,23,42,0.08)
--shadow-glow-accent: 0 0 0 1px rgba(79,70,229,0.2), 0 0 16px rgba(79,70,229,0.12)
```

---

## Typography

### Font Loading

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

### Type Scale

| Token | Font | Size | Weight | Line Height | Letter Spacing | Usage |
|---|---|---|---|---|---|---|
| `--type-hero` | Syne | 36px | 800 | 1.1 | -0.03em | Dashboard page title |
| `--type-display` | Syne | 28px | 700 | 1.15 | -0.02em | KPI hero value |
| `--type-title` | Inter | 20px | 700 | 1.25 | -0.01em | Section headers |
| `--type-subtitle` | Inter | 16px | 600 | 1.4 | -0.005em | Card titles |
| `--type-body` | Inter | 14px | 400 | 1.6 | 0 | Body text, table cells |
| `--type-body-strong` | Inter | 14px | 600 | 1.6 | 0 | Emphasized body |
| `--type-label` | Inter | 12px | 600 | 1.4 | 0.06em | KPI labels (uppercase) |
| `--type-caption` | Inter | 11px | 500 | 1.5 | 0.04em | Chart axis, timestamps |
| `--type-mono` | 'JetBrains Mono', monospace | 13px | 500 | 1.5 | 0 | Numbers in tables |
| `--type-tag` | Inter | 11px | 700 | 1 | 0.08em | Badges, status tags |

### Number Display Rules

| Value | Format | Example |
|---|---|---|
| Revenue ≥ $1M | `$X.XM` | `$2.3M` |
| Revenue ≥ $1K | `$X.XK` | `$286K` |
| Revenue < $1K | `$XXX` | `$847` |
| Percentage | `XX.X%` | `12.4%` |
| Growth positive | `+X.X%` with ▲ | `▲ +8.3%` |
| Growth negative | `-X.X%` with ▼ | `▼ -3.1%` |
| Integer count | locale string | `5,420` |
| Days (recency) | `X days` | `14 days` |

---

## Animation System

### Philosophy
Motion has one job: **direct attention to data that changed**. Every animation is under 400ms. Staggered children create a sense of sequential reveal, not chaos. No animation runs longer than the time it takes to read the element it's animating.

### Keyframes (globals.css)

```css
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
}

@keyframes slideInLeft {
  from { opacity: 0; transform: translateX(-16px); }
  to   { opacity: 1; transform: translateX(0); }
}

@keyframes slideInRight {
  from { opacity: 0; transform: translateX(16px); }
  to   { opacity: 1; transform: translateX(0); }
}

@keyframes numberRise {
  from { opacity: 0; transform: translateY(8px) scale(0.9); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes borderGlow {
  0%, 100% { border-color: var(--border-default); }
  50%       { border-color: var(--border-accent);
              box-shadow: var(--shadow-glow-accent); }
}

@keyframes ambientDrift {
  0%, 100% { background-position: 0% 0%; }
  33%       { background-position: 100% 50%; }
  66%       { background-position: 50% 100%; }
}

@keyframes statusBlink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.4; }
}

@keyframes shimmerSweep {
  0%   { background-position: -600px 0; }
  100% { background-position: 600px 0; }
}

/* Respect user motion preference */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### Framer Motion Variants (reusable)

```typescript
// frontend/src/utils/motionVariants.ts

export const pageVariant = {
  hidden:  { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, y: -6, transition: { duration: 0.2 } }
}

export const cardVariant = {
  hidden:  { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.38, ease: [0.4, 0, 0.2, 1] }
  })
}

export const numberVariant = {
  hidden:  { opacity: 0, y: 8, scale: 0.88 },
  visible: { opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.42, ease: [0.34, 1.56, 0.64, 1] }  // spring
  }
}

export const sidebarItemVariant = {
  hidden:  { opacity: 0, x: -12 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { delay: i * 0.04, duration: 0.28 }
  })
}

export const tableRowVariant = {
  hidden:  { opacity: 0 },
  visible: (i: number) => ({
    opacity: 1,
    transition: { delay: Math.min(i * 0.03, 0.3), duration: 0.25 }
  })
}
```

### Animation Usage Map

| Element | Animation | Duration | Notes |
|---|---|---|---|
| Page mount | `pageVariant` (Framer) | 350ms | Entire page fades up |
| KPI card grid | `cardVariant` stagger | 380ms / card, 60ms gap | Cards appear L→R |
| KPI value | `numberVariant` | 420ms | Spring bounce — once per mount |
| Sidebar nav items | `sidebarItemVariant` | 280ms / item, 40ms gap | On first load only |
| Chart container | `fadeUp` CSS, 500ms, 100ms delay | — | |
| Table rows | `tableRowVariant` | 250ms, 30ms gap, max 300ms total | Cap at 10 rows |
| Active nav glow | `borderGlow` CSS | 2.5s infinite | Only active item |
| Critical status dot | `statusBlink` CSS | 1.4s infinite | 🔴 only |
| Page background | `ambientDrift` CSS | 24s infinite | Very subtle, dark mode |
| Theme toggle | CSS `transition: background 0.4s` | 400ms | Color swap |
| Hover on card | CSS `transform: translateY(-2px)` | 200ms ease | All interactive cards |
| Filter panel open | `slideInRight` (mobile drawer) | 280ms | |
| Mobile nav drawer | `slideInLeft` | 280ms | |
| Toast notification | Framer spring | 300ms | react-hot-toast custom |
| Chart tooltip | Recharts default (instant) | — | No animation needed |
| Skeleton loading | `shimmerSweep` CSS | 1.4s infinite | |

---

## Component Design Specifications

### 1. App Shell

```
Desktop (≥1024px):
┌──────────────────────────────────────────────────────────────────┐
│ SIDEBAR (260px fixed)  │ TOPBAR (h-14, full width minus sidebar)│
│                        ├────────────────────────────────────────│
│ [Logo + Brand]         │ PAGE CONTENT                           │
│                        │  max-w-[1400px] mx-auto px-6 py-5     │
│ [Nav Section: CORE]    │                                        │
│  • Overview            │                                        │
│  • Sales               │                                        │
│  • Products            │                                        │
│  • Customers           │                                        │
│  • Regions             │                                        │
│                        │                                        │
│ [Nav Section: ML]      │                                        │
│  • Sales Forecast      │                                        │
│  • Demand Forecast     │                                        │
│  • Inventory           │                                        │
│  • Discounts           │                                        │
│  • Seasonality         │                                        │
│                        │                                        │
│ [Filter Panel]         │                                        │
│  Date Range            │                                        │
│  Region                │                                        │
│  Category              │                                        │
│  Segment               │                                        │
│  [Reset]               │                                        │
│                        │                                        │
│ [Theme Toggle: ☀/🌙]  │                                        │
└────────────────────────┴────────────────────────────────────────┘

Tablet (768–1023px): Icon-only sidebar (60px), tap to expand
Mobile (<768px):    No sidebar. Top bar with hamburger → full-screen drawer
                    Bottom tab bar: Overview | Sales | Products | ⋯More | Forecast
```

---

### 2. KPI Card

The most-viewed component. Glass surface with a gradient top accent stripe unique to each metric.

```
┌─────────────────────────────────────────┐
│ ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔  ← 2px gradient stripe (metric-specific color)
│                                         │
│  TOTAL REVENUE           📈             │  ← Icon: low-opacity, 40px, background
│                                         │
│  $2.3M                                  │  ← Syne 800, 34px, text-primary
│                                         │
│  ▲ +8.3%  vs last period                │  ← Inter 500, 13px, success color
│                                         │
└─────────────────────────────────────────┘

States:
• Default:   surface-01 bg, border-default
• Hover:     surface-02 bg, border-accent, translateY(-2px), shadow-elevated
• Loading:   shimmer skeleton overlay
• Negative:  delta text uses --accent-danger

Gradient stripe colors per metric:
  Revenue  → --gradient-hero (indigo→violet→cyan)
  Profit   → --gradient-success (cyan)
  Orders   → linear(135deg, #6366F1, #4F46E5)  (indigo)
  Customers → linear(135deg, #F59E0B, #D97706) (amber)
  Units    → linear(135deg, #06B6D4, #0891B2)  (cyan)
  AOV      → linear(135deg, #8B5CF6, #6366F1)  (violet→indigo)
  Margin   → gradient-success
  Growth   → dynamic: gradient-success or gradient-danger
```

**React component skeleton:**

```tsx
// components/ui/KPICard.tsx
interface KPICardProps {
  label: string
  value: string
  delta?: string
  deltaPositive?: boolean
  icon: LucideIcon
  gradientClass: string  // Tailwind gradient class
  index: number          // for stagger animation delay
  loading?: boolean
}
```

---

### 3. Chart Card (wrapper for all charts)

```
┌─────────────────────────────────────────────────────────────────┐
│ Card Title                        [Secondary action / Legend]   │  ← subtitle optional
│ Subtitle or insight line                                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   [Recharts chart — ResponsiveContainer 100% × 320px default]   │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│  💡 Insight: Technology generates 37% of revenue at 2× the     │  ← only when data supports
│     average profit margin.                                       │
└─────────────────────────────────────────────────────────────────┘

Styling:
  background: var(--surface-01)
  border: 1px solid var(--border-subtle)
  border-radius: 14px
  padding: 20px 24px
  box-shadow: var(--shadow-card)
  transition: border-color 0.2s, box-shadow 0.2s
  animation: fadeUp 0.5s ease 0.1s both
```

---

### 4. Data Table

```
┌────────────────────────────────────────────────────────────────────┐
│ [Search input]                              [⬇ Export CSV]         │
├────────────────────────────────────────────────────────────────────┤
│ PRODUCT ↕         CATEGORY    REVENUE ↓    PROFIT     MARGIN      │  ← sticky header
├────────────────────────────────────────────────────────────────────┤
│ Canon imageCLASS  Technology  $61,599      $17,899    29.1%       │
│ HP LaserJet ...   Technology  $54,444      $12,100    22.2%       │
│ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─        │
│ Cubify CubeX 3D   Technology  $7,999       -$3,400    -42.5%      │  ← profit: danger color
└────────────────────────────────────────────────────────────────────┘
│  1–10 of 1,850        [← Prev]  1  2  3 … 185  [Next →]          │
└────────────────────────────────────────────────────────────────────┘

Styling:
  thead th: type-label, uppercase, text-secondary, sticky top-0, surface-02 bg
  tbody tr: type-mono for numbers, hover surface-03
  Row animation: tableRowVariant, staggered on mount
  Negative profit cell: text-accent-danger, font-weight 600
  Sort indicator: Lucide ChevronUp/Down icon, rotates 180° on click
  Responsive: on mobile, horizontally scrollable, key columns pinned
```

---

### 5. Status Badges

```tsx
// Three variants — only text + dot, no emoji in production code
const statusConfig = {
  Critical:  { dot: 'animate-[statusBlink_1.4s_infinite]', bg: 'bg-rose-500/12', text: 'text-rose-400',   border: 'border-rose-500/25' },
  'Low Stock': { dot: '',                                  bg: 'bg-amber-500/12', text: 'text-amber-400',  border: 'border-amber-500/25' },
  Healthy:   { dot: '',                                    bg: 'bg-cyan-500/12',  text: 'text-cyan-400',   border: 'border-cyan-500/25' },
}

// Output: pill badge — 11px, 700 weight, letter-spaced, rounded-full
// Dot: 6px circle, left of text, animates only for Critical
```

---

### 6. Sidebar Navigation

```tsx
// Each nav item
<motion.div
  custom={index}
  variants={sidebarItemVariant}
  initial="hidden"
  animate="visible"
  className={cn(
    "flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer text-sm font-medium",
    "transition-all duration-200",
    isActive
      ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_12px_rgba(99,102,241,0.15)]"
      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
  )}
>
  <Icon size={16} />
  <span>{label}</span>
  {isActive && <div className="ml-auto w-1 h-4 rounded-full bg-gradient-to-b from-indigo-400 to-violet-500" />}
</motion.div>

// Active item gets an animated right-edge indicator bar + glow border
// Section labels: 10px, 700 weight, 0.10em spacing, text-muted
```

---

### 7. Forecast Chart (specialized)

```
Timeline chart with two distinct regions:

Blue region (historical):
  Recharts Line, stroke: #6366F1, strokeWidth: 2
  Area fill: rgba(99,102,241,0.08)

Teal region (forecast):
  Recharts Line, stroke: #06B6D4, strokeWidth: 2, strokeDasharray: "6 3"
  Area fill: rgba(6,182,212,0.06)

Divider:
  Recharts ReferenceLine at forecast start date
  stroke: rgba(255,255,255,0.15), strokeDasharray: "4 4"
  Label: "Forecast →", fill: slate-400, fontSize: 11

Confidence band (optional):
  Recharts Area between lower/upper bounds
  fill: rgba(6,182,212,0.05)
```

---

### 8. Filter Panel (sidebar section)

```
FILTERS                              ← section label
──────────────────────────────
📅 Date Range
  [Jan 1, 2022]  →  [Dec 31, 2022]  ← date pickers, custom styled

🌍 Region
  [All] [East] [West] [Central] [South]   ← pill toggles, multi-select

📦 Category
  [Multiselect dropdown]

🏷️ Sub-Category
  [Multiselect dropdown — cascades from Category]

👤 Segment
  [All] [Consumer] [Corporate] [Home Office]

──────────────────────────────
[↺ Reset all filters]              ← ghost button, indigo text
Applied: 3 filters                 ← count badge when active
──────────────────────────────

Mobile: Filter panel opens as a bottom sheet (slides up 85% screen height)
```

---

### 9. Empty State

```tsx
// Shown when filtered data = 0 rows
<motion.div variants={scaleIn} className="flex flex-col items-center py-16 px-8 text-center">
  <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
    <SearchX size={24} className="text-slate-500" />
  </div>
  <p className="text-sm font-semibold text-slate-300 mb-1">No data matches these filters</p>
  <p className="text-sm text-slate-500 max-width-xs">
    Try widening your date range or removing a filter.
  </p>
  <button onClick={resetFilters} className="mt-4 text-indigo-400 text-sm font-medium hover:text-indigo-300">
    Reset filters
  </button>
</motion.div>
```

---

### 10. Skeleton Loading

```css
.skeleton {
  background: linear-gradient(
    90deg,
    var(--surface-02) 25%,
    var(--surface-03) 50%,
    var(--surface-02) 75%
  );
  background-size: 600px 100%;
  animation: shimmerSweep 1.4s ease infinite;
  border-radius: 8px;
}
/* Heights: KPI card 100px, chart 320px, table row 44px */
```

---

## Page Layout Specifications

### Executive Overview

```
Page header: "Good morning." (Syne 800, 36px)
Subtitle: "Here's how your store performed — {filter summary}"

Row 1: [Revenue] [Profit] [Orders] [Customers]  — 4-col grid
Row 2: [Units]   [AOV]    [Margin] [Growth]      — 4-col grid
(Mobile: 2-col grid across both rows)

Full-width: Sales Trend chart (Daily/Weekly/Monthly toggle — pill tabs)

Two-col:
  Left (60%): Top 5 Products (compact table, rank #, sparkline bar)
  Right (40%): Inventory Snapshot (3 status cards: Critical/Low/Healthy counts)

Full-width: Sales by Category (horizontal bar chart)

Animation: cardVariant stagger on KPI rows, then chart sections fade up
```

### Sales Analytics

```
Aggregation: [Daily] [Weekly] [Monthly]  — pill toggle (top right of chart)

Full-width: Sales Trend Line Chart (area fill, gradient)

Two-col:
  Left: Sales by Category (horizontal bar, sorted desc)
  Right: Segment Share (donut — 60% hole, center shows total)

Full-width: Sales by Sub-Category (grouped bar: Revenue + Profit side-by-side)

Two-col:
  Left: MoM Growth   metric card + mini sparkline
  Right: YoY Growth  metric card + mini sparkline

Insight block below sub-category chart.
```

### Product Analytics

```
Tabs: [🏆 Top Products] [📉 Underperformers] [📊 Profitability Map]

Top Products:
  Metric selector: [Revenue] [Profit] [Quantity] — pill toggle
  Horizontal bar chart (top 10)
  Table below: rank, product, category, value, margin %

Underperformers:
  Bottom 10 by Profit — negative values shown in danger color
  Table: product, loss amount, avg discount, category

Profitability Map:
  Scatter plot — X: Sales, Y: Profit, Bubble size: Qty, Color: Category
  Reference cross at (median_sales, 0)
  Quadrant labels: "Cash Cows" | "Loss Leaders" | "Stars" | "Niche"
  Tooltip: product name + all metrics
```

### Forecast Page

```
Horizon: [7 Days ●] [30 Days ○]  — radio pill

Hero metrics row: [Model: GradientBoosting] [MAE: $1,102] [RMSE: $1,241] [R²: 0.87]
(These are KPI-style mini cards, smaller than main KPIs)

Full-width: Historical + Forecast Chart
  - Blue area: last 90 days historical
  - Teal dashed: forecast
  - Divider line with label
  - Recharts brush for zoom

Two-col:
  Left: Model Comparison table (4 rows, best model row highlighted with accent border)
  Right: Forecast table (date + predicted value, 7 or 30 rows)

[⬇ Download Forecast CSV]
```

### Inventory Intelligence

```
Disclaimer banner:
  ⚠️ amber banner: "Inventory levels are SIMULATED from historical demand. Not real stock data."

Status summary: [🔴 5 Critical] [🟡 8 Low Stock] [🟢 42 Healthy]
(Clickable — filters table below to that status)

Full-width: Inventory Table
  Columns: Product | Stock | Avg Daily | 7d Forecast | 30d Forecast | Status | Reorder Qty
  Sort by status (Critical first) by default
  Status cell: badge component
  Reorder Qty: bold indigo if > 0, dash if 0

Detail panel (expandable row or right-side drawer on click):
  Product Name
  Current Stock vs Reorder Point (progress bar visualization)
  Reorder formula breakdown
  [Place Order: X units]  ← ghost action button (no real action)
```

---

## Recharts Configuration

All charts use this base config:

```typescript
// utils/chartConfig.ts
export const baseChartProps = {
  margin: { top: 8, right: 8, left: 0, bottom: 0 }
}

export const axisStyle = (theme: 'dark' | 'light') => ({
  tick: { fill: theme === 'dark' ? '#94A3B8' : '#64748B', fontSize: 11, fontFamily: 'Inter' },
  axisLine: { stroke: 'transparent' },
  tickLine: { stroke: 'transparent' },
})

export const gridStyle = (theme: 'dark' | 'light') => ({
  stroke: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.06)',
  strokeDasharray: '3 3',
  vertical: false,
})

export const tooltipStyle = (theme: 'dark' | 'light') => ({
  contentStyle: {
    background: theme === 'dark' ? '#1A2235' : '#FFFFFF',
    border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)'}`,
    borderRadius: '10px',
    boxShadow: theme === 'dark'
      ? '0 8px 32px rgba(0,0,0,0.5)'
      : '0 8px 24px rgba(15,23,42,0.12)',
    padding: '10px 14px',
    fontSize: 12,
    fontFamily: 'Inter',
  },
  labelStyle: {
    color: theme === 'dark' ? '#94A3B8' : '#64748B',
    fontWeight: 600,
    marginBottom: 4,
  }
})
```

### Chart Color Palettes

```typescript
export const PALETTE_CATEGORY = {
  Technology:      '#6366F1',   // indigo
  'Office Supplies': '#06B6D4', // cyan
  Furniture:       '#F59E0B',   // amber
}

export const PALETTE_SEGMENT = {
  Consumer:    '#6366F1',
  Corporate:   '#8B5CF6',
  'Home Office': '#06B6D4',
}

export const PALETTE_REGION = {
  East:    '#6366F1',
  West:    '#8B5CF6',
  Central: '#F59E0B',
  South:   '#06B6D4',
}

export const PALETTE_SERIES = [
  '#6366F1', '#06B6D4', '#F59E0B', '#8B5CF6', '#F43F5E', '#10B981'
]

export const PALETTE_STATUS = {
  Critical:  '#F43F5E',
  'Low Stock': '#F59E0B',
  Healthy:   '#06B6D4',
}
```

---

## Responsive Component Behavior

| Component | Desktop | Tablet | Mobile |
|---|---|---|---|
| KPI grid | 4 columns | 2 columns | 2 columns |
| Sidebar | Fixed 260px | Icon-only 60px | Hidden (drawer) |
| Chart height | 320px | 280px | 220px |
| Data table | Full columns | Horizontal scroll | Key cols + scroll |
| Filter panel | Sidebar section | Sidebar section | Bottom sheet |
| Page nav | Left sidebar | Left icon sidebar | Bottom tab bar |
| Forecast chart | Full width | Full width | Full width, shorter |
| Split layouts | 60/40 or 50/50 | 50/50 | Stacked |
| KPI card value | 34px | 28px | 26px |
| Tooltip | Hover | Hover + tap | Tap only |

---

## Theme Toggle Implementation

```tsx
// store/themeStore.ts (Zustand with localStorage persist)
const useThemeStore = create(persist((set) => ({
  theme: 'dark' as 'dark' | 'light',
  toggle: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
}), { name: 'ecom-theme' }))

// In App.tsx, apply to html element:
useEffect(() => {
  document.documentElement.setAttribute('data-theme', theme)
}, [theme])

// In globals.css:
:root[data-theme="dark"]  { /* dark tokens */ }
:root[data-theme="light"] { /* light tokens */ }
// All components use var(--token-name) — zero conditional styling in components
```

---

## CSS Architecture

```
styles/
├── globals.css       @layer base — resets, @font-face, keyframes, scrollbar
├── themes.css        :root[data-theme] — all CSS custom properties
└── (Tailwind handles everything else via utility classes)
```

```css
/* globals.css — sample structure */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  *, *::before, *::after { box-sizing: border-box; }

  html {
    scroll-behavior: smooth;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    background-color: var(--surface-base);
    color: var(--text-primary);
    font-family: 'Inter', -apple-system, sans-serif;
    font-size: 14px;
    line-height: 1.6;
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: var(--border-strong);
    border-radius: 10px;
  }
  ::-webkit-scrollbar-thumb:hover { background: var(--accent-primary); }

  /* Page background — dark mode ambient drift */
  :root[data-theme="dark"] body::before {
    content: '';
    position: fixed;
    inset: 0;
    background: var(--gradient-ambient);
    background-size: 300% 300%;
    animation: ambientDrift 24s ease-in-out infinite;
    pointer-events: none;
    z-index: 0;
  }
}
```

---

## Tailwind Config Extension

```typescript
// tailwind.config.ts
export default {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: ['attribute', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'sans-serif'],
        display: ['Syne', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        surface: {
          base: 'var(--surface-base)',
          1: 'var(--surface-01)',
          2: 'var(--surface-02)',
          3: 'var(--surface-03)',
        },
        accent: {
          primary: 'var(--accent-primary)',
          secondary: 'var(--accent-secondary)',
          tertiary: 'var(--accent-tertiary)',
          danger: 'var(--accent-danger)',
          warm: 'var(--accent-warm)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          default: 'var(--border-default)',
          strong: 'var(--border-strong)',
          accent: 'var(--border-accent)',
        },
        tx: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        }
      },
      borderRadius: {
        '2xl': '14px',
        '3xl': '20px',
      },
      boxShadow: {
        'card':         'var(--shadow-card)',
        'elevated':     'var(--shadow-elevated)',
        'glow-accent':  'var(--shadow-glow-accent)',
      },
      animation: {
        'ambient-drift': 'ambientDrift 24s ease-in-out infinite',
        'status-blink':  'statusBlink 1.4s ease infinite',
        'shimmer':       'shimmerSweep 1.4s ease infinite',
        'border-glow':   'borderGlow 2.5s ease infinite',
      },
    }
  },
  plugins: [],
}
```

---

## Design Don'ts

- ❌ No gradients on text except the hero page title (Syne) — one instance only
- ❌ No card shadows in light mode that look "floating" — use border + subtle shadow only
- ❌ No emoji in production UI — use Lucide icons exclusively
- ❌ No animation on axis tick values in charts
- ❌ No staggered animations on more than 8 items (cap delay at 300ms)
- ❌ No font size below 11px anywhere
- ❌ No more than 4 colors in a single chart
- ❌ No `position: absolute` for layout — use CSS Grid and Flexbox
- ❌ No hardcoded pixel widths for responsive containers
- ❌ No Tailwind `@apply` abuse — keep utility classes in JSX, not CSS
- ❌ No animation on the ambient background in light mode — too busy
