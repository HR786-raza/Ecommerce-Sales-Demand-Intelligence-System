import React, { useState } from 'react'
import {
  useSalesTrend,
  useSalesByCategory,
  useSalesBySubCategory,
  useSalesBySegment,
} from '../hooks/useSales'
import { useKPIs } from '../hooks/useKPIs'
import { ChartCard } from '../components/ui/ChartCard'
import { LineChart } from '../components/charts/LineChart'
import { BarChart } from '../components/charts/BarChart'
import { DonutChart } from '../components/charts/DonutChart'
import { KPICard } from '../components/ui/KPICard'
import { formatCurrency, formatPct, formatDelta } from '../utils/format'
import { DollarSign, TrendingUp, Percent, ShoppingCart } from 'lucide-react'
import { clsx } from 'clsx'

export const Sales: React.FC = () => {
  const [period, setPeriod] = useState<string>('monthly')

  const { data: kpis, isLoading: kpisLoading } = useKPIs()
  const { data: trend, isLoading: trendLoading } = useSalesTrend(period)
  const { data: categories, isLoading: catLoading } = useSalesByCategory()
  const { data: subCategories, isLoading: subLoading } = useSalesBySubCategory()
  const { data: segments, isLoading: segLoading } = useSalesBySegment()

  const topCategory = categories && categories.length > 0 ? categories[0] : null
  const insightText = topCategory && kpis && kpis.total_revenue > 0
    ? `${topCategory.category} generates ${formatCurrency(topCategory.revenue, true)} (${formatPct((topCategory.revenue / kpis.total_revenue) * 100)} of store revenue) with a ${formatPct(topCategory.profit_margin)} operating profit margin.`
    : null

  const growthFormatted = kpis ? formatDelta(kpis.sales_growth_pct) : { text: '0.0%', positive: true }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="pb-1 border-b border-border-default/40 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-tx-primary tracking-tight">
            Sales & Revenue Analytics
          </h1>
          <p className="text-xs sm:text-sm text-tx-secondary mt-0.5">
            Detailed revenue trends, category contributions, and market segment breakdown
          </p>
        </div>
      </div>

      {/* Mini-KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total Revenue"
          value={kpis ? formatCurrency(kpis.total_revenue, true) : '$0'}
          delta={growthFormatted.text}
          deltaPositive={growthFormatted.positive}
          subtext="vs previous"
          icon={DollarSign}
          gradientClass="from-accent-primary to-accent-secondary"
          loading={kpisLoading}
        />
        <KPICard
          label="Total Profit"
          value={kpis ? formatCurrency(kpis.total_profit, true) : '$0'}
          icon={TrendingUp}
          gradientClass="from-cyan-400 to-cyan-600"
          loading={kpisLoading}
        />
        <KPICard
          label="Profit Margin"
          value={kpis ? formatPct(kpis.profit_margin) : '0.0%'}
          deltaPositive={(kpis?.profit_margin || 0) > 0}
          icon={Percent}
          gradientClass="from-emerald-400 to-teal-600"
          loading={kpisLoading}
        />
        <KPICard
          label="Avg Order Value"
          value={kpis ? formatCurrency(kpis.avg_order_value) : '$0'}
          icon={ShoppingCart}
          gradientClass="from-violet-500 to-indigo-600"
          loading={kpisLoading}
        />
      </div>

      {/* Sales Trend Line Chart with Period Toggle */}
      <ChartCard
        title="Revenue & Profit Trajectory"
        subtitle="Chronological sales volume against bottom-line profitability"
        loading={trendLoading}
        action={
          <div className="flex items-center gap-1 bg-surface-2 p-1 rounded-xl border border-border-default">
            {['daily', 'weekly', 'monthly'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={clsx(
                  'px-3 py-1 text-xs font-semibold rounded-lg capitalize transition-colors cursor-pointer',
                  period === p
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

      {/* Two Column: Category Ranking (Horizontal Bar) & Customer Segment Share (Donut) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Sales by Category"
            subtitle="Ranked revenue and profit across product categories"
            loading={catLoading}
          >
            <BarChart
              data={
                categories?.map((c) => ({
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

        <div className="lg:col-span-5">
          <ChartCard
            title="Segment Revenue Share"
            subtitle="Sales distribution across customer segments"
            loading={segLoading}
          >
            <DonutChart
              data={
                segments?.map((s) => ({
                  name: s.segment,
                  value: s.revenue,
                })) || []
              }
              centerLabel="Segments"
              centerValue={formatCurrency(
                segments?.reduce((acc, s) => acc + s.revenue, 0) || 0,
                true
              )}
            />
          </ChartCard>
        </div>
      </div>

      {/* Full-width Sub-Category Breakdown */}
      <ChartCard
        title="Sub-Category Performance Breakdown"
        subtitle="Revenue and profit comparison across sub-categories"
        insight={insightText}
        loading={subLoading}
      >
        <BarChart
          data={
            subCategories?.map((s) => ({
              name: s.sub_category,
              value: s.revenue,
              value2: s.profit,
            })) || []
          }
          dataKey="value"
          dataKey2="value2"
          name="Revenue"
          name2="Profit"
          isCurrency
        />
      </ChartCard>
    </div>
  )
}

export default Sales
