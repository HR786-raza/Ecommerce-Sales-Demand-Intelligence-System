import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { useDiscount } from '../hooks/useDiscount'
import { ChartCard } from '../components/ui/ChartCard'
import { HistogramChart } from '../components/charts/HistogramChart'
import { BarChart } from '../components/charts/BarChart'
import { DataTable } from '../components/ui/DataTable'
import { DiscountBandItem } from '../api/client'
import { formatCurrency, formatPct, formatNumber } from '../utils/format'

export const Discounts: React.FC = () => {
  const { data: discountData, isLoading } = useDiscount()

  const discountColumns: ColumnDef<DiscountBandItem>[] = [
    {
      accessorKey: 'band',
      header: 'Discount Tier',
      cell: ({ row }) => (
        <span className="font-bold text-accent-primary">{row.original.band}</span>
      ),
    },
    {
      accessorKey: 'order_count',
      header: 'Total Orders',
      cell: ({ row }) => formatNumber(row.original.order_count),
    },
    {
      accessorKey: 'avg_sales',
      header: 'Avg Order Value',
      cell: ({ row }) => formatCurrency(row.original.avg_sales),
    },
    {
      accessorKey: 'avg_profit',
      header: 'Avg Profit / Order',
      cell: ({ row }) => (
        <span className={row.original.avg_profit < 0 ? 'text-accent-danger font-semibold' : 'text-accent-tertiary'}>
          {formatCurrency(row.original.avg_profit)}
        </span>
      ),
    },
    {
      accessorKey: 'avg_margin',
      header: 'Net Margin %',
      cell: ({ row }) => (
        <span className={row.original.avg_margin < 0 ? 'text-accent-danger font-semibold' : 'text-accent-tertiary'}>
          {formatPct(row.original.avg_margin)}
        </span>
      ),
    },
    {
      accessorKey: 'total_revenue',
      header: 'Total Sales Volume',
      cell: ({ row }) => formatCurrency(row.original.total_revenue),
    },
  ]

  // Find lowest margin band for insight
  const lossBand = discountData?.find((d) => d.avg_margin < 0 || d.avg_profit < 0)
  const bestBand = discountData && discountData.length > 0 ? discountData[0] : null
  const insightText = lossBand
    ? `Discounts in the ${lossBand.band} tier cause margin erosion, averaging ${formatCurrency(lossBand.avg_profit)} net loss per order (${formatPct(lossBand.avg_margin)} margin). Capping discounts at 20–30% preserves profitability.`
    : bestBand
    ? `Lower discount tiers (${bestBand.band}) deliver the highest net profit margin at ${formatPct(bestBand.avg_margin)}.`
    : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1 border-b border-border-default/40">
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-tx-primary tracking-tight">
          Discount & Margin Elasticity Analysis
        </h1>
        <p className="text-xs sm:text-sm text-tx-secondary mt-0.5">
          Evaluate promotional discounting impact on customer basket sizes and net operating margins
        </p>
      </div>

      {/* Main Histogram Comparison Chart */}
      <ChartCard
        title="Discount Band Financial Yield (Avg Revenue vs Avg Profit)"
        subtitle="Comparing average transaction value and bottom-line profit across promotion tiers"
        insight={insightText}
        loading={isLoading}
      >
        <HistogramChart
          data={discountData || []}
          xKey="band"
          mode="financial"
        />
      </ChartCard>

      {/* Two Column: Order Volume Distribution & Net Profit Margin per Band */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <ChartCard
            title="Order Volume by Discount Tier"
            subtitle="Transaction frequency distribution across discount levels"
            loading={isLoading}
          >
            <BarChart
              data={
                discountData?.map((d) => ({
                  name: d.band,
                  value: d.order_count,
                })) || []
              }
              dataKey="value"
              name="Orders"
              color="#8B5CF6"
              isCurrency={false}
            />
          </ChartCard>
        </div>

        <div className="lg:col-span-6">
          <ChartCard
            title="Net Profit Margin by Discount Tier (%)"
            subtitle="Profitability percentage realized across promotional tiers"
            loading={isLoading}
          >
            <BarChart
              data={
                discountData?.map((d) => ({
                  name: d.band,
                  value: d.avg_margin,
                })) || []
              }
              dataKey="value"
              name="Net Margin %"
              color="#06B6D4"
              isCurrency={false}
            />
          </ChartCard>
        </div>
      </div>

      {/* Detailed DataTable */}
      <DataTable
        title="Discount Tier Performance Breakdown"
        columns={discountColumns}
        data={discountData || []}
        fileName="discount_analysis.csv"
        loading={isLoading}
      />
    </div>
  )
}

export default Discounts
