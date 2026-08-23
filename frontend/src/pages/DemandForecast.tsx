import React, { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { useProductsList, useDemandForecast } from '../hooks/useForecast'
import { ChartCard } from '../components/ui/ChartCard'
import { AreaChart } from '../components/charts/AreaChart'
import { DataTable } from '../components/ui/DataTable'
import { EmptyState } from '../components/ui/EmptyState'
import { formatNumber, formatDate } from '../utils/format'
import { PackageSearch } from 'lucide-react'
import { clsx } from 'clsx'

export const DemandForecast: React.FC = () => {
  const [horizon, setHorizon] = useState<number>(30)
  const { data: productsList } = useProductsList()
  const [selectedProduct, setSelectedProduct] = useState<string>('')

  // Auto-select first product when list loads
  React.useEffect(() => {
    if (productsList && productsList.length > 0 && !selectedProduct) {
      setSelectedProduct(productsList[0])
    }
  }, [productsList, selectedProduct])

  const { data: demandData, isLoading: demandLoading } = useDemandForecast(
    selectedProduct || null,
    horizon
  )

  const demandTableColumns: ColumnDef<{ date: string; predicted_quantity: number }>[] = [
    {
      accessorKey: 'date',
      header: 'Forecast Date',
      cell: ({ row }) => formatDate(row.original.date, 'short'),
    },
    {
      accessorKey: 'predicted_quantity',
      header: 'Predicted Demand (Units)',
      cell: ({ row }) => (
        <span className="font-bold text-accent-tertiary">
          {formatNumber(row.original.predicted_quantity)} units
        </span>
      ),
    },
  ]

  const activeForecast = horizon === 7 ? demandData?.forecast_7d : demandData?.forecast_30d

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1 border-b border-border-default/40 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-tx-primary tracking-tight">
            Per-Product Demand Forecasting
          </h1>
          <p className="text-xs sm:text-sm text-tx-secondary mt-0.5">
            Unit demand forecasting models for top-selling catalog items
          </p>
        </div>

        {/* Product Selector Dropdown & Horizon */}
        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <div className="flex items-center gap-2 bg-surface-2 p-1 rounded-xl border border-border-default">
            <PackageSearch className="w-4 h-4 text-tx-muted ml-2" />
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="bg-transparent text-xs font-semibold text-tx-primary pr-3 py-1 focus:outline-none cursor-pointer max-w-[200px] truncate"
            >
              {productsList?.map((prod) => (
                <option key={prod} value={prod} className="bg-surface-1 text-tx-primary">
                  {prod}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 bg-surface-2 p-1 rounded-xl border border-border-default">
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
                {d}D
              </button>
            ))}
          </div>
        </div>
      </div>

      {demandData?.insufficient_data ? (
        <EmptyState
          title="Insufficient historical data"
          message={`Product "${selectedProduct}" has fewer than 50 daily observations. Per-product demand forecasting requires substantial continuous transactions.`}
        />
      ) : (
        <div className="space-y-6">
          <ChartCard
            title={`Unit Demand Forecast: ${selectedProduct || 'Selected Product'}`}
            subtitle={`Historical daily units sold vs ${horizon}-day machine learning prediction`}
            loading={demandLoading}
            chartHeight="h-[380px]"
          >
            <AreaChart
              historical={demandData?.historical.map((h) => ({ date: h.date, value: Number(h.quantity) })) || []}
              forecast={activeForecast?.map((f) => ({ date: f.date, value: Number(f.predicted_quantity) })) || []}
              isCurrency={false}
              label="Units"
            />
          </ChartCard>

          <DataTable
            title={`${horizon}-Day Unit Demand Schedule`}
            columns={demandTableColumns}
            data={activeForecast || []}
            fileName={`${selectedProduct}_demand_forecast.csv`}
            loading={demandLoading}
          />
        </div>
      )}
    </div>
  )
}

export default DemandForecast
