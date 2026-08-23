import React from 'react'
import { useSeasonality } from '../hooks/useSeasonality'
import { ChartCard } from '../components/ui/ChartCard'
import { BarChart } from '../components/charts/BarChart'
import { formatCurrency } from '../utils/format'

export const Seasonality: React.FC = () => {
  const { data: seasonality, isLoading } = useSeasonality()

  const peakMonth = seasonality?.monthly && seasonality.monthly.length > 0
    ? [...seasonality.monthly].sort((a, b) => b.total_sales - a.total_sales)[0]
    : null

  const peakQuarter = seasonality?.quarterly && seasonality.quarterly.length > 0
    ? [...seasonality.quarterly].sort((a, b) => b.revenue - a.revenue)[0]
    : null

  const peakDow = seasonality?.by_dow && seasonality.by_dow.length > 0
    ? [...seasonality.by_dow].sort((a, b) => b.total_sales - a.total_sales)[0]
    : null

  const insightText = peakMonth && peakQuarter
    ? `Store demand reaches annual peak in ${peakMonth.month_name} (${formatCurrency(peakMonth.total_sales, true)} sales). ${peakQuarter.label} is the dominant sales quarter, with ${peakDow?.day_name || 'weekdays'} delivering highest average order volume.`
    : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1 border-b border-border-default/40">
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-tx-primary tracking-tight">
          Seasonality & Recurring Demand Cycles
        </h1>
        <p className="text-xs sm:text-sm text-tx-secondary mt-0.5">
          Uncover cyclical patterns, peak holiday months, and day-of-week purchasing behavior
        </p>
      </div>

      {/* Monthly Sales Cycle Bar Chart */}
      <ChartCard
        title="Annual Monthly Sales Cycle (Jan – Dec)"
        subtitle="Average transaction volume and aggregate revenue generated per calendar month"
        insight={insightText}
        loading={isLoading}
      >
        <BarChart
          data={
            seasonality?.monthly.map((m) => ({
              name: m.month_name,
              value: m.total_sales,
              value2: m.avg_sales,
            })) || []
          }
          dataKey="value"
          dataKey2="value2"
          name="Total Sales"
          name2="Avg Order Sales"
          color="#6366F1"
          color2="#06B6D4"
          isCurrency
        />
      </ChartCard>

      {/* Two Column: Day-of-Week Pattern & Quarterly Revenue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Day-of-Week Purchasing Pattern"
            subtitle="Sales volume distribution across Monday through Sunday"
            loading={isLoading}
          >
            <BarChart
              data={
                seasonality?.by_dow.map((d) => ({
                  name: d.day_name,
                  value: d.total_sales,
                })) || []
              }
              dataKey="value"
              name="Sales Volume"
              color="#8B5CF6"
              isCurrency
            />
          </ChartCard>
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            title="Quarterly Revenue Distribution"
            subtitle="Gross sales generated per business quarter (Q1–Q4)"
            loading={isLoading}
          >
            <BarChart
              data={
                seasonality?.quarterly.map((q) => ({
                  name: q.label,
                  value: q.revenue,
                })) || []
              }
              dataKey="value"
              name="Quarterly Revenue"
              color="#06B6D4"
              isCurrency
            />
          </ChartCard>
        </div>
      </div>
    </div>
  )
}

export default Seasonality
