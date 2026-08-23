import React, { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { useSalesForecast } from '../hooks/useForecast'
import { ChartCard } from '../components/ui/ChartCard'
import { AreaChart } from '../components/charts/AreaChart'
import { DataTable } from '../components/ui/DataTable'
import { KPICard } from '../components/ui/KPICard'
import { ModelComparisonItem } from '../api/client'
import { formatCurrency, formatDate } from '../utils/format'
import { Sparkles, BrainCircuit, Activity, BarChart2 } from 'lucide-react'
import { clsx } from 'clsx'

export const Forecasting: React.FC = () => {
  const [horizon, setHorizon] = useState<number>(30)
  const { data: forecastData, isLoading } = useSalesForecast(horizon)

  const comparisonColumns: ColumnDef<ModelComparisonItem>[] = [
    {
      accessorKey: 'model',
      header: 'Model Name',
      cell: ({ row }) => (
        <span className={clsx(
          'font-semibold',
          row.original.model === forecastData?.model_name
            ? 'text-accent-primary flex items-center gap-1.5'
            : 'text-tx-primary'
        )}>
          {row.original.model}
          {row.original.model === forecastData?.model_name && (
            <span className="px-1.5 py-0.2 rounded text-[10px] bg-accent-primary/20 text-accent-primary">
              Best
            </span>
          )}
        </span>
      ),
    },
    {
      accessorKey: 'mae',
      header: 'MAE ($)',
      cell: ({ row }) => formatCurrency(row.original.mae),
    },
    {
      accessorKey: 'rmse',
      header: 'RMSE ($)',
      cell: ({ row }) => formatCurrency(row.original.rmse),
    },
    {
      accessorKey: 'r2',
      header: 'R² Score',
      cell: ({ row }) => row.original.r2.toFixed(3),
    },
  ]

  const forecastTableColumns: ColumnDef<{ date: string; predicted_sales: number }>[] = [
    {
      accessorKey: 'date',
      header: 'Forecast Date',
      cell: ({ row }) => formatDate(row.original.date, 'short'),
    },
    {
      accessorKey: 'predicted_sales',
      header: 'Predicted Revenue',
      cell: ({ row }) => (
        <span className="font-bold text-accent-tertiary">
          {formatCurrency(row.original.predicted_sales)}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1 border-b border-border-default/40 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-tx-primary tracking-tight">
            Sales & Demand Forecasting
          </h1>
          <p className="text-xs sm:text-sm text-tx-secondary mt-0.5">
            Machine learning time-series projection evaluated across multiple regression models
          </p>
        </div>

        {/* Horizon Toggle */}
        <div className="flex items-center gap-1.5 bg-surface-2 p-1 rounded-xl border border-border-default self-start sm:self-auto">
          {[7, 30].map((d) => (
            <button
              key={d}
              onClick={() => setHorizon(d)}
              className={clsx(
                'px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer',
                horizon === d
                  ? 'bg-accent-primary text-white shadow-sm'
                  : 'text-tx-secondary hover:text-tx-primary'
              )}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {/* Model Performance Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Selected ML Model"
          value={forecastData?.model_name || 'GradientBoosting'}
          icon={BrainCircuit}
          gradientClass="from-accent-primary to-accent-secondary"
          loading={isLoading}
        />
        <KPICard
          label="Mean Absolute Error (MAE)"
          value={forecastData ? formatCurrency(forecastData.mae) : '$0'}
          subtext="Avg prediction variance"
          icon={Activity}
          gradientClass="from-cyan-400 to-cyan-600"
          loading={isLoading}
        />
        <KPICard
          label="Root Mean Squared Error"
          value={forecastData ? formatCurrency(forecastData.rmse) : '$0'}
          subtext="Validation RMSE"
          icon={BarChart2}
          gradientClass="from-violet-500 to-indigo-600"
          loading={isLoading}
        />
        <KPICard
          label="Goodness of Fit (R²)"
          value={forecastData ? forecastData.r2.toFixed(3) : '0.000'}
          subtext="Coefficient of determination"
          icon={Sparkles}
          gradientClass="from-emerald-400 to-teal-600"
          loading={isLoading}
        />
      </div>

      {/* Historical vs Forecast Area Chart */}
      <ChartCard
        title={`${horizon}-Day Continuous Sales Forecast`}
        subtitle="Last 90 days historical revenue connected with iterative rollforward machine learning predictions"
        loading={isLoading}
        chartHeight="h-[380px]"
      >
        <AreaChart
          historical={forecastData?.historical.map((h) => ({ date: h.date, value: Number(h.sales) })) || []}
          forecast={forecastData?.forecast.map((f) => ({ date: f.date, value: Number(f.predicted_sales) })) || []}
          label="Sales"
        />
      </ChartCard>

      {/* Two Column: Model Comparison & Forecast Output Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <DataTable
            title="Algorithm Comparison Benchmark"
            columns={comparisonColumns}
            data={forecastData?.model_comparison || []}
            fileName="model_comparison.csv"
            loading={isLoading}
          />
        </div>

        <div className="lg:col-span-6">
          <DataTable
            title={`${horizon}-Day Predicted Revenue Data`}
            columns={forecastTableColumns}
            data={(forecastData?.forecast as any) || []}
            fileName="sales_forecast.csv"
            loading={isLoading}
          />
        </div>
      </div>
    </div>
  )
}

export default Forecasting
