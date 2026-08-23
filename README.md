# E-Commerce Sales & Demand Intelligence System
**Enterprise-grade analytics, machine learning sales forecasting, customer RFM segmentation, and inventory simulation platform.**

[![Python 3.10+](https://img.shields.io/badge/python-3.10%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115%2B-009688.svg)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18.3-61DAFB.svg)](https://reactjs.org/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5.5-3178C6.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS 3](https://img.shields.io/badge/Tailwind-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/tests-36%20passed-success.svg)](file:///D:/Data%20Science%20Internship/Auspify%20Technologies/E-Commerce%20Sales%20&%20Demand%20Intelligence%20System/tests)

---

## 🌟 Key Capabilities & System Features

- **Executive Analytics Dashboard:** Real-time KPI scorecards ($7.24M revenue, $897K profit, 12.39% margin) with interactive sales trajectory charts and category breakdowns.
- **Obsidian Commerce Design System:** Custom dual-mode Obsidian (dark) & Quartz (light) design system with custom CSS variables, glassmorphism cards, and fluid Framer Motion animations.
- **Machine Learning Sales & Demand Forecasting:** Multi-model regression suite (Linear Regression, Random Forest, Gradient Boosting) with zero temporal data leakage, evaluating MAE/RMSE/$R^2$ scores and generating 30-day iterative predictions.
- **Customer RFM Segmentation & 2D PCA:** Unsupervised K-Means clustering ($K=4$) categorizing 633 customers into actionable personas (*Champions*, *Loyal*, *Promising/New*, *At Risk/Churning*) with interactive 2D PCA cluster projections.
- **Promotional Discount Elasticity:** Deep dive into discount tiers identifying the critical "Discount Cliff" where margins turn negative.
- **Inventory Replenishment & Stockout Simulator:** Parametric supply chain simulation computing Safety Stock ($Z=1.65$), Reorder Points (ROP), and recommended batch purchase quantities across $3, 5, 7, 10, 14$-day lead times.
- **Global Cascading Filters:** Zustand-powered synchronized filtering across dates, geographic regions, categories, sub-categories, and customer segments.

---

## 🏗️ System Architecture

```
                                  USER BROWSER
                                       │
                      React 18 + Vite + TypeScript
                   "Obsidian Commerce" Design System
                                       │
               ┌───────────────────────┴───────────────────────┐
               ▼                                               ▼
     TanStack Query v5 Hooks                         Zustand Store Engine
  (useKPIs, useSales, useForecast...)           (themeStore, filterStore)
               │
               ▼  HTTP REST (/api)
     FastAPI Backend Server (Port 8000)
               │
   ┌───────────┴───────────┬───────────────────────────┐
   ▼                       ▼                           ▼
Data Service Singleton   ML Inference Models       REST API Routers
(data/processed/         (models/*.pkl,             (/kpis, /sales, /products,
 cleaned_sales.csv)       outputs/*.csv)             /customers, /regions,
                                                     /discount, /seasonality,
                                                     /forecast, /inventory)
```

---

## 📂 Project Directory Structure

```
.
├── backend/                  # FastAPI Application Core
│   ├── routers/              # 10 REST API Routers
│   ├── schemas/              # Pydantic v2 Request/Response Schemas
│   ├── services/             # In-memory DataFrame Singleton Service
│   └── main.py               # FastAPI App Lifespan & CORS Setup
├── data/
│   ├── raw/                  # Original raw transaction dataset
│   └── processed/            # Cleaned & standardized dataset (2,500 rows)
├── frontend/                 # React 18 + Vite + TypeScript Client
│   ├── src/
│   │   ├── api/              # Axios Client & TypeScript Interfaces
│   │   ├── components/       # Layout, UI (KPICard, DataTable), Charts (Recharts)
│   │   ├── hooks/            # 10 TanStack Query Hooks
│   │   ├── pages/            # 11 Dashboard Pages
│   │   ├── store/            # Zustand Filter & Theme Stores
│   │   ├── styles/           # obsidian/quartz CSS Design Tokens
│   │   └── utils/            # Color Resolvers, Formatters, Motion Variants
│   ├── package.json
│   └── vite.config.ts
├── models/                   # Serialized ML Models & Benchmark JSONs
├── notebooks/                # 6 Jupyter Analysis & Exploration Notebooks
├── outputs/                  # Exported Forecast & Segmentation CSVs
├── reports/                  # Executive Business Insights Report
├── src/                      # Core Pure Python Data Science Engine
│   ├── data_loader.py        # Loading & Schema Validation
│   ├── data_cleaning.py      # Cleansing, Title-Casing, Imputation
│   ├── feature_engineering.py# Temporal Features, Lags, Rolling Means, RFM
│   ├── analytics.py          # Aggregations, KPIs, Discount & Seasonality
│   ├── forecasting.py        # Sales & Per-Product Demand ML Regressors
│   ├── segmentation.py       # RFM Scaling, K-Means Clustering, PCA
│   └── inventory.py          # Safety Stock, ROP, Stockout Simulation
├── tests/                    # Pytest Automated Test Suite (36 Tests)
├── train_models.py           # Unified CLI Pipeline Runner
└── requirements.txt          # Python Dependencies
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ & npm

### 2. Python Backend Setup
```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Run the end-to-end data pipeline and train ML models
python train_models.py

# 3. Launch FastAPI backend server (Port 8000)
uvicorn backend.main:app --reload --port 8000
```
*API Documentation will be accessible at: `http://localhost:8000/docs`*

### 3. Frontend Client Setup
```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install dependencies (if not already installed)
npm install

# 3. Start development server (Port 5173)
npm run dev
```
*Open `http://localhost:5173` in your browser.*

---

## 🧪 Automated Testing

The system includes a 36-test automated test suite covering data cleaning, temporal feature engineering, machine learning pipelines, and all REST endpoints:

```bash
# Run pytest test suite
pytest -v
```

All 36 tests run and pass in ~9.5s.

---

## 📊 Business Insights & Recommendations

For the full strategic findings, product profitability quadrants, discount cliff analysis, and customer persona retention playbooks, refer to:
👉 **[`reports/business_insights_report.md`](file:///D:/Data%20Science%20Internship/Auspify%20Technologies/E-Commerce%20Sales%20&%20Demand%20Intelligence%20System/reports/business_insights_report.md)**

---

## 👨‍💻 Author

**Hassan Raza**

- 🎓 BS Computer Science
- 💼 Data Science / AI & Machine Learning Enthusiast
- 🌐 GitHub: [HR786-raza](https://github.com/HR786-raza)
- 📍 Multan, Pakistan

---

⭐ If you found this project useful, consider giving it a star on GitHub!