import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DollarSign,
  TrendingUp,
  ShoppingBag,
  Users,
  Layers,
  CreditCard,
  Percent,
  Activity,
  Boxes,
  ArrowUpRight,
} from 'lucide-react'
import { ColumnDef } from '@tanstack/react-table'
import { useKPIs } from '../hooks/useKPIs'
import { useSalesTrend, useSalesByCategory } from '../hooks/useSales'
import { useTopProducts } from '../hooks/useProducts'
import { useInventorySummary } from '../hooks/useInventory'
import { useFilterStore, countActiveFilters } from '../store/filterStore'
import { KPICard } from '../components/ui/KPICard'
import { ChartCard } from '../components/ui/ChartCard'
import { LineChart } from '../components/charts/LineChart'
import { BarChart } from '../components/charts/BarChart'
import { DataTable } from '../components/ui/DataTable'
import { StatusBadge } from '../components/ui/StatusBadge'
import { ProductItem } from '../api/client'
import { formatCurrency, formatPct, formatNumber, formatDelta } from '../utils/format'
import { clsx } from 'clsx'

export const Overview: React.FC = () => {
  const [trendPeriod, setTrendPeriod] = useState<string>('monthly')
  const filters = useFilterStore()
  const activeCount = countActiveFilters(filters)

  const { data: kpis, isLoading: kpisLoading } = useKPIs()
  const { data: trend, isLoading: trendLoading } = useSalesTrend(trendPeriod)
  const { data: topProds, isLoading: prodsLoading } = useTopProducts(5, 'Sales')
  const { data: categoryData, isLoading: catLoading } = useSalesByCategory()
  const { data: invSummary, isLoading: invLoading } = useInventorySummary()

  const productColumns: ColumnDef<ProductItem>[] = [
    {
      accessorKey: 'product_name',
      header: 'Product',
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
      cell: ({ row }) => formatCurrency(row.original.revenue, true),
    },
    {
      accessorKey: 'profit_margin',
      header: 'Margin',
      cell: ({ row }) => formatPct(row.original.profit_margin),
    },
  ]

  const topCategory = categoryData && categoryData.length > 0 ? categoryData[0] : null
  const insightText = topCategory && kpis && kpis.total_revenue > 0
    ? `${topCategory.category} leads with ${formatCurrency(topCategory.revenue, true)} (${formatPct((topCategory.revenue / kpis.total_revenue) * 100)} of revenue) at a ${formatPct(topCategory.profit_margin)} margin.`
    : null

  const growthFormatted = kpis ? formatDelta(kpis.sales_growth_pct) : { text: '0.0%', positive: true }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1 border-b border-border-default/40">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-tx-primary tracking-tight">
            Good morning.
          </h1>
          <p className="text-xs sm:text-sm text-tx-secondary mt-1">
            {activeCount > 0
              ? `Filtered view (${activeCount} active filters) · Updated in real-time`
              : 'Showing full operational dataset · All regions and categories'}
          </p>
        </div>
        {activeCount > 0 && (
          <button
            onClick={() => filters.resetFilters()}
            className="text-xs font-semibold text-accent-primary hover:underline cursor-pointer self-start sm:self-auto"
          >
            Reset filters ({activeCount})
          </button>
        )}
      </div>

      {/* 8 Primary KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Row 1 */}
        <KPICard
          label="Total Revenue"
          value={kpis ? formatCurrency(kpis.total_revenue, true) : '$0'}
          delta={growthFormatted.text}
          deltaPositive={growthFormatted.positive}
          subtext="period growth"
          icon={DollarSign}
          gradientClass="from-accent-primary via-accent-secondary to-accent-tertiary"
          index={0}
          loading={kpisLoading}
        />
        <KPICard
          label="Total Profit"
          value={kpis ? formatCurrency(kpis.total_profit, true) : '$0'}
          delta={kpis ? `${formatPct(kpis.profit_margin)} margin` : undefined}
          deltaPositive={(kpis?.profit_margin || 0) > 0}
          icon={TrendingUp}
          gradientClass="from-cyan-400 to-cyan-600"
          index={1}
          loading={kpisLoading}
        />
        <KPICard
          label="Total Orders"
          value={kpis ? formatNumber(kpis.total_orders) : '0'}
          icon={ShoppingBag}
          gradientClass="from-indigo-500 to-violet-600"
          index={2}
          loading={kpisLoading}
        />
        <KPICard
          label="Total Customers"
          value={kpis ? formatNumber(kpis.total_customers) : '0'}
          icon={Users}
          gradientClass="from-amber-400 to-amber-600"
          index={3}
          loading={kpisLoading}
        />

        {/* Row 2 */}
        <KPICard
          label="Units Sold"
          value={kpis ? formatNumber(kpis.units_sold) : '0'}
          icon={Layers}
          gradientClass="from-cyan-400 to-teal-500"
          index={4}
          loading={kpisLoading}
        />
        <KPICard
          label="Avg Order Value"
          value={kpis ? formatCurrency(kpis.avg_order_value) : '$0'}
          icon={CreditCard}
          gradientClass="from-violet-500 to-indigo-600"
          index={5}
          loading={kpisLoading}
        />
        <KPICard
          label="Profit Margin"
          value={kpis ? formatPct(kpis.profit_margin) : '0.0%'}
          deltaPositive={(kpis?.profit_margin || 0) > 0}
          icon={Percent}
          gradientClass="from-emerald-400 to-teal-600"
          index={6}
          loading={kpisLoading}
        />
        <KPICard
          label="Sales Growth"
          value={growthFormatted.text}
          deltaPositive={growthFormatted.positive}
          subtext="chronological delta"
          icon={Activity}
          gradientClass={
            growthFormatted.positive
              ? 'from-emerald-500 to-cyan-500'
              : 'from-rose-500 to-rose-700'
          }
          index={7}
          loading={kpisLoading}
        />
      </div>

      {/* Main Sales Trend Chart */}
      <ChartCard
        title="Sales & Revenue Trajectory"
        subtitle="Chronological transaction trend across your operational timeline"
        loading={trendLoading}
        action={
          <div className="flex items-center gap-1 bg-surface-2 p-1 rounded-xl border border-border-default">
            {['daily', 'weekly', 'monthly'].map((p) => (
              <button
                key={p}
                onClick={() => setTrendPeriod(p)}
                className={clsx(
                  'px-2.5 py-1 text-xs font-semibold rounded-lg capitalize transition-colors cursor-pointer',
                  trendPeriod === p
                    ? 'bg-accent-primary text-white shadow-sm'
                    : 'text-tx-secondary hover:text-tx-primary'
                )}
              >
                {p}
              </button>
            ))}
          </div>
        }
      >
        <LineChart
          data={trend?.data || []}
          dataKey="sales"
          dataKey2="profit"
          name="Revenue"
          name2="Profit"
          isCurrency
        />
      </ChartCard>

      {/* Two Column: Top Products (60%) & Inventory Snapshot (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Top 5 Products */}
        <div className="lg:col-span-7">
          <ChartCard
            title="Top Performing Products"
            subtitle="Highest grossing items by total sales volume"
            loading={prodsLoading}
            chartHeight="h-auto"
            action={
              <Link
                to="/products"
                className="text-xs font-semibold text-accent-primary hover:text-accent-secondary flex items-center gap-1"
              >
                View all <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            <DataTable
              columns={productColumns}
              data={topProds || []}
              pageSize={5}
              searchPlaceholder="Filter top products..."
              className="border-none shadow-none bg-transparent"
            />
          </ChartCard>
        </div>

        {/* Right Column: Inventory Snapshot */}
        <div className="lg:col-span-5">
          <ChartCard
            title="Inventory Health Snapshot"
            subtitle="Simulated real-time stockout risk alerts"
            loading={invLoading}
            chartHeight="h-auto"
            action={
              <Link
                to="/inventory"
                className="text-xs font-semibold text-accent-primary hover:text-accent-secondary flex items-center gap-1"
              >
                Manage stock <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            <div className="space-y-4 py-2">
              <div className="p-4 rounded-xl bg-surface-2 border border-border-default flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                    <Boxes className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-tx-secondary font-medium">Critical Stockout Risk</div>
                    <div className="font-display font-extrabold text-xl text-tx-primary">
                      {invSummary?.critical ?? 0} items
                    </div>
                  </div>
                </div>
                <StatusBadge status="Critical" />
              </div>

              <div className="p-4 rounded-xl bg-surface-2 border border-border-default flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <Boxes className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-tx-secondary font-medium">Low Stock Warning</div>
                    <div className="font-display font-extrabold text-xl text-tx-primary">
                      {invSummary?.low_stock ?? 0} items
                    </div>
                  </div>
                </div>
                <StatusBadge status="Low Stock" />
              </div>

              <div className="p-4 rounded-xl bg-surface-2 border border-border-default flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <Boxes className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-tx-secondary font-medium">Healthy Inventory</div>
                    <div className="font-display font-extrabold text-xl text-tx-primary">
                      {invSummary?.healthy ?? 0} items
                    </div>
                  </div>
                </div>
                <StatusBadge status="Healthy" />
              </div>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Full-width Category Breakdown */}
      <ChartCard
        title="Revenue by Product Category"
        subtitle="Gross revenue generation across product hierarchy"
        insight={insightText}
        loading={catLoading}
      >
        <BarChart
          data={
            categoryData?.map((c) => ({
              name: c.category,
              value: c.revenue,
              value2: c.profit,
            })) || []
          }
          dataKey="value"
          dataKey2="value2"
          name="Revenue"
          name2="Profit"
          orientation="horizontal"
          isCurrency
        />
      </ChartCard>
    </div>
  )
}

export default Overview
