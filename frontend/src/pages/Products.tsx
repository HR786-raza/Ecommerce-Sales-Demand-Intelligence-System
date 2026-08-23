import React, { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import {
  useTopProducts,
  useBottomProducts,
  useProductProfitability,
} from '../hooks/useProducts'
import { ChartCard } from '../components/ui/ChartCard'
import { BarChart } from '../components/charts/BarChart'
import { ScatterPlot } from '../components/charts/ScatterPlot'
import { DataTable } from '../components/ui/DataTable'
import { ProductItem } from '../api/client'
import { formatCurrency, formatPct, formatNumber } from '../utils/format'
import { Trophy, TrendingDown, Target } from 'lucide-react'
import { clsx } from 'clsx'

export const Products: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'top' | 'bottom' | 'map'>('top')
  const [topMetric, setTopMetric] = useState<string>('Sales')

  const { data: topData, isLoading: topLoading } = useTopProducts(10, topMetric)
  const { data: bottomData, isLoading: bottomLoading } = useBottomProducts(10, 'Profit')
  const { data: scatterData, isLoading: scatterLoading } = useProductProfitability()

  // Columns for Top & Bottom DataTables
  const productColumns: ColumnDef<ProductItem>[] = [
    {
      accessorKey: 'product_name',
      header: 'Product Name',
      cell: ({ row }) => (
        <div>
          <div className="font-semibold text-tx-primary line-clamp-1">{row.original.product_name}</div>
          <div className="text-[10px] text-tx-muted">{row.original.category}</div>
        </div>
      ),
    },
    {
      accessorKey: 'revenue',
      header: 'Revenue',
      cell: ({ row }) => formatCurrency(row.original.revenue),
    },
    {
      accessorKey: 'profit',
      header: 'Net Profit',
      cell: ({ row }) => (
        <span className={row.original.profit < 0 ? 'text-accent-danger font-semibold' : 'text-accent-tertiary'}>
          {formatCurrency(row.original.profit)}
        </span>
      ),
    },
    {
      accessorKey: 'quantity',
      header: 'Units Sold',
      cell: ({ row }) => formatNumber(row.original.quantity),
    },
    {
      accessorKey: 'profit_margin',
      header: 'Margin %',
      cell: ({ row }) => (
        <span className={row.original.profit_margin < 0 ? 'text-accent-danger font-semibold' : 'text-accent-tertiary'}>
          {formatPct(row.original.profit_margin)}
        </span>
      ),
    },
  ]

  // Count loss makers in scatter dataset
  const lossMakingCount = scatterData?.filter((p) => p.profit < 0).length || 0
  const totalProds = scatterData?.length || 1
  const mapInsight = lossMakingCount > 0
    ? `${lossMakingCount} of ${totalProds} tracked products (${formatPct((lossMakingCount / totalProds) * 100)}) are operating at negative net margins (loss leaders). Review pricing or discount caps.`
    : 'All tracked products are currently yielding positive gross operating margins.'

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="pb-1 border-b border-border-default/40 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-tx-primary tracking-tight">
            Product Performance & Profitability
          </h1>
          <p className="text-xs sm:text-sm text-tx-secondary mt-0.5">
            Identify revenue leaders, underperforming loss-makers, and margin distribution quadrants
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 bg-surface-2 p-1 rounded-2xl border border-border-default self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('top')}
            className={clsx(
              'flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer',
              activeTab === 'top'
                ? 'bg-accent-primary text-white shadow-sm'
                : 'text-tx-secondary hover:text-tx-primary'
            )}
          >
            <Trophy className="w-3.5 h-3.5" />
            Top Performers
          </button>

          <button
            onClick={() => setActiveTab('bottom')}
            className={clsx(
              'flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer',
              activeTab === 'bottom'
                ? 'bg-accent-danger text-white shadow-sm'
                : 'text-tx-secondary hover:text-tx-primary'
            )}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            Underperformers
          </button>

          <button
            onClick={() => setActiveTab('map')}
            className={clsx(
              'flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer',
              activeTab === 'map'
                ? 'bg-accent-secondary text-white shadow-sm'
                : 'text-tx-secondary hover:text-tx-primary'
            )}
          >
            <Target className="w-3.5 h-3.5" />
            Profitability Map
          </button>
        </div>
      </div>

      {/* Tab 1: Top Performers */}
      {activeTab === 'top' && (
        <div className="space-y-6">
          <ChartCard
            title={`Top 10 Products by ${topMetric}`}
            subtitle="Ranked revenue and unit sales contributions"
            loading={topLoading}
            action={
              <div className="flex items-center gap-1 bg-surface-2 p-1 rounded-xl border border-border-default">
                {['Sales', 'Profit', 'Quantity'].map((metric) => (
                  <button
                    key={metric}
                    onClick={() => setTopMetric(metric)}
                    className={clsx(
                      'px-2.5 py-1 text-xs font-semibold rounded-lg capitalize transition-colors cursor-pointer',
                      topMetric === metric
                        ? 'bg-accent-primary text-white shadow-sm'
                        : 'text-tx-secondary hover:text-tx-primary'
                    )}
                  >
                    {metric === 'Sales' ? 'Revenue' : metric}
                  </button>
                ))}
              </div>
            }
          >
            <BarChart
              data={
                topData?.map((p) => ({
                  name: p.product_name,
                  value:
                    topMetric === 'Sales'
                      ? p.revenue
                      : topMetric === 'Profit'
                      ? p.profit
                      : p.quantity,
                  value2: topMetric === 'Sales' ? p.profit : undefined,
                })) || []
              }
              dataKey="value"
              dataKey2={topMetric === 'Sales' ? 'value2' : undefined}
              name={topMetric === 'Sales' ? 'Revenue' : topMetric}
              name2="Profit"
              orientation="horizontal"
              isCurrency={topMetric !== 'Quantity'}
            />
          </ChartCard>

          <DataTable
            title="Top Products Detailed Summary"
            columns={productColumns}
            data={topData || []}
            fileName="top_products.csv"
            loading={topLoading}
          />
        </div>
      )}

      {/* Tab 2: Underperformers */}
      {activeTab === 'bottom' && (
        <div className="space-y-6">
          <ChartCard
            title="Lowest Margin & Loss-Making Products"
            subtitle="Items with negative profit or lowest net margins"
            loading={bottomLoading}
          >
            <BarChart
              data={
                bottomData?.map((p) => ({
                  name: p.product_name,
                  value: p.profit,
                })) || []
              }
              dataKey="value"
              name="Net Profit (Loss)"
              color="#F43F5E"
              orientation="horizontal"
              isCurrency
            />
          </ChartCard>

          <DataTable
            title="Underperforming Products Breakdown"
            columns={productColumns}
            data={bottomData || []}
            fileName="underperforming_products.csv"
            loading={bottomLoading}
          />
        </div>
      )}

      {/* Tab 3: Profitability Map (Scatter) */}
      {activeTab === 'map' && (
        <div className="space-y-6">
          <ChartCard
            title="Product Profitability Quadrants"
            subtitle="Scatter analysis of Revenue vs Net Profit (Bubble size indicates sales volume)"
            insight={mapInsight}
            loading={scatterLoading}
            chartHeight="h-[420px]"
          >
            <ScatterPlot
              data={
                scatterData?.map((p) => ({
                  x: p.revenue,
                  y: p.profit,
                  z: p.quantity,
                  name: p.product_name,
                  category: p.category,
                  profitMargin: p.profit_margin,
                })) || []
              }
              xLabel="Revenue ($)"
              yLabel="Net Profit ($)"
              showQuadrants
            />
          </ChartCard>
        </div>
      )}
    </div>
  )
}

export default Products
