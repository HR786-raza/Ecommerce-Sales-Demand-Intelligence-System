import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import {
  useCustomerMetrics,
  useTopCustomers,
  useCustomerSegments,
  useCustomerRFM,
} from '../hooks/useCustomers'
import { useSalesBySegment } from '../hooks/useSales'
import { KPICard } from '../components/ui/KPICard'
import { ChartCard } from '../components/ui/ChartCard'
import { BarChart } from '../components/charts/BarChart'
import { DonutChart } from '../components/charts/DonutChart'
import { ScatterPlot } from '../components/charts/ScatterPlot'
import { DataTable } from '../components/ui/DataTable'
import { TopCustomerItem } from '../api/client'
import { formatCurrency, formatNumber } from '../utils/format'
import { Users, UserPlus, UserCheck, DollarSign, ShoppingCart, Award } from 'lucide-react'

export const Customers: React.FC = () => {
  const { data: metrics, isLoading: metricsLoading } = useCustomerMetrics()
  const { data: topCusts, isLoading: topLoading } = useTopCustomers(10)
  const { data: segmentsSales, isLoading: segSalesLoading } = useSalesBySegment()
  const { data: rfmSegments } = useCustomerSegments()
  const { data: rfmPoints, isLoading: rfmPointsLoading } = useCustomerRFM()

  const customerColumns: ColumnDef<TopCustomerItem>[] = [
    {
      accessorKey: 'customer_id',
      header: 'Customer ID',
      cell: ({ row }) => (
        <span className="font-bold text-accent-primary">{row.original.customer_id}</span>
      ),
    },
    {
      accessorKey: 'segment',
      header: 'Segment / Type',
      cell: ({ row }) => (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-surface-2 border border-border-default">
          {row.original.segment}
        </span>
      ),
    },
    {
      accessorKey: 'total_orders',
      header: 'Total Orders',
      cell: ({ row }) => formatNumber(row.original.total_orders),
    },
    {
      accessorKey: 'total_revenue',
      header: 'Total Spend',
      cell: ({ row }) => formatCurrency(row.original.total_revenue),
    },
    {
      accessorKey: 'total_profit',
      header: 'Net Profit Contributed',
      cell: ({ row }) => (
        <span className={row.original.total_profit < 0 ? 'text-accent-danger font-semibold' : 'text-accent-tertiary'}>
          {formatCurrency(row.original.total_profit)}
        </span>
      ),
    },
    {
      accessorKey: 'avg_order_value',
      header: 'Avg Order Value (AOV)',
      cell: ({ row }) => formatCurrency(row.original.avg_order_value),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1 border-b border-border-default/40">
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-tx-primary tracking-tight">
          Customer Analytics & Segmentation
        </h1>
        <p className="text-xs sm:text-sm text-tx-secondary mt-0.5">
          Customer lifecycle metrics, high-value spenders, and RFM behavioral clusters
        </p>
      </div>

      {/* 5 Mini-KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        <KPICard
          label="Total Customers"
          value={metrics ? formatNumber(metrics.total_customers) : '0'}
          icon={Users}
          gradientClass="from-indigo-500 to-violet-600"
          loading={metricsLoading}
        />
        <KPICard
          label="New Customers"
          value={metrics ? formatNumber(metrics.new_customers) : '0'}
          icon={UserPlus}
          gradientClass="from-cyan-400 to-cyan-600"
          loading={metricsLoading}
        />
        <KPICard
          label="Returning Customers"
          value={metrics ? formatNumber(metrics.returning_customers) : '0'}
          icon={UserCheck}
          gradientClass="from-emerald-400 to-teal-600"
          loading={metricsLoading}
        />
        <KPICard
          label="Avg Spend / Cust"
          value={metrics ? formatCurrency(metrics.avg_spend_per_customer) : '$0'}
          icon={DollarSign}
          gradientClass="from-violet-500 to-indigo-600"
          loading={metricsLoading}
        />
        <KPICard
          label="Avg Order Frequency"
          value={metrics ? `${metrics.avg_order_frequency.toFixed(1)} orders` : '0'}
          icon={ShoppingCart}
          gradientClass="from-amber-400 to-amber-600"
          loading={metricsLoading}
        />
      </div>

      {/* Two Column: Segment Revenue Bar Chart & Segment Share Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Revenue & Profit by Segment"
            subtitle="Financial contribution across customer classifications"
            loading={segSalesLoading}
          >
            <BarChart
              data={
                segmentsSales?.map((s) => ({
                  name: s.segment,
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

        <div className="lg:col-span-5">
          <ChartCard
            title="Customer Base Distribution"
            subtitle="Segment proportions across store transactions"
            loading={segSalesLoading}
          >
            <DonutChart
              data={
                segmentsSales?.map((s) => ({
                  name: s.segment,
                  value: s.orders,
                })) || []
              }
              centerLabel="Total Orders"
              centerValue={formatNumber(
                segmentsSales?.reduce((acc, s) => acc + s.orders, 0) || 0
              )}
              isCurrency={false}
            />
          </ChartCard>
        </div>
      </div>

      {/* Top 10 Spenders DataTable */}
      <DataTable
        title="Top Spenders & High-Value Clients"
        columns={customerColumns}
        data={topCusts || []}
        fileName="top_customers.csv"
        loading={topLoading}
      />

      {/* RFM Machine Learning Customer Segments Section */}
      {rfmSegments && rfmSegments.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-border-default">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-xl text-tx-primary flex items-center gap-2">
                <Award className="w-5 h-5 text-accent-primary" />
                RFM Behavioral Customer Segments
              </h2>
              <p className="text-xs text-tx-secondary mt-0.5">
                K-Means clustering based on Recency, Frequency, and Monetary valuation
              </p>
            </div>
          </div>

          {/* Segment Summary Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {rfmSegments.map((seg) => (
              <div
                key={seg.segment_label}
                className="p-4 rounded-2xl bg-surface-1 border border-border-default shadow-card hover:border-border-accent transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-accent-primary">
                    {seg.segment_label}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-surface-2 text-tx-secondary">
                    {seg.pct_of_total}% of base
                  </span>
                </div>
                <div className="font-display font-extrabold text-2xl text-tx-primary mb-2">
                  {formatNumber(seg.customer_count)} <span className="text-xs font-normal text-tx-muted">custs</span>
                </div>
                <div className="space-y-1 text-xs text-tx-secondary border-t border-border-subtle pt-2">
                  <div className="flex justify-between">
                    <span>Avg Recency:</span>
                    <span className="font-mono text-tx-primary">{seg.avg_recency_days} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Frequency:</span>
                    <span className="font-mono text-tx-primary">{seg.avg_frequency} orders</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Spend:</span>
                    <span className="font-mono text-tx-primary">{formatCurrency(seg.avg_monetary)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* PCA 2D Cluster Scatter Plot */}
          {rfmPoints && rfmPoints.length > 0 && (
            <ChartCard
              title="2D PCA Customer Segment Space"
              subtitle="Dimensionality reduction visualization of customer behavioral clusters"
              loading={rfmPointsLoading}
              chartHeight="h-[380px]"
            >
              <ScatterPlot
                data={rfmPoints.map((p) => ({
                  x: p.pca_x ?? p.recency,
                  y: p.pca_y ?? p.monetary,
                  z: p.frequency,
                  name: p.customer_id,
                  segment: p.segment_label,
                }))}
                xLabel="PCA Component 1"
                yLabel="PCA Component 2"
                colorBy="segment"
                isCurrencyX={false}
                isCurrencyY={false}
                showQuadrants={false}
              />
            </ChartCard>
          )}
        </div>
      )}
    </div>
  )
}

export default Customers
