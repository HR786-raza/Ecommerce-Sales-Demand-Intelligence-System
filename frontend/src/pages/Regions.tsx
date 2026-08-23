import React, { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { useRegions, useStateData } from '../hooks/useRegions'
import { KPICard } from '../components/ui/KPICard'
import { ChartCard } from '../components/ui/ChartCard'
import { BarChart } from '../components/charts/BarChart'
import { DataTable } from '../components/ui/DataTable'
import { StateSummaryItem } from '../api/client'
import { formatCurrency, formatPct, formatNumber } from '../utils/format'
import { MapPin, Globe } from 'lucide-react'
import { clsx } from 'clsx'

export const Regions: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<string>('All')

  const { data: regionsSummary, isLoading: regionsLoading } = useRegions()
  const { data: stateData, isLoading: stateLoading } = useStateData(
    selectedRegion === 'All' ? undefined : selectedRegion
  )

  const topRegions = regionsSummary?.slice(0, 4) || []

  const stateColumns: ColumnDef<StateSummaryItem>[] = [
    {
      accessorKey: 'state',
      header: 'City / State',
      cell: ({ row }) => (
        <span className="font-semibold text-tx-primary flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-accent-primary" />
          {row.original.state}
        </span>
      ),
    },
    {
      accessorKey: 'region',
      header: 'Region / Territory',
      cell: ({ row }) => (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-surface-2 border border-border-default">
          {row.original.region}
        </span>
      ),
    },
    {
      accessorKey: 'revenue',
      header: 'Total Revenue',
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
      accessorKey: 'orders',
      header: 'Orders Processed',
      cell: ({ row }) => formatNumber(row.original.orders),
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1 border-b border-border-default/40">
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-tx-primary tracking-tight">
          Regional Sales & Geographic Analytics
        </h1>
        <p className="text-xs sm:text-sm text-tx-secondary mt-0.5">
          Territory breakdowns, regional margins, and state/city performance comparisons
        </p>
      </div>

      {/* Top 4 Region Scorecards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topRegions.map((reg, idx) => (
          <KPICard
            key={reg.region}
            label={`${reg.region} Region`}
            value={formatCurrency(reg.revenue, true)}
            delta={`${formatPct(reg.profit_margin)} margin`}
            deltaPositive={reg.profit_margin > 0}
            subtext={`${formatNumber(reg.orders)} orders`}
            icon={Globe}
            gradientClass={
              idx === 0
                ? 'from-accent-primary to-accent-secondary'
                : idx === 1
                ? 'from-cyan-400 to-cyan-600'
                : idx === 2
                ? 'from-amber-400 to-amber-600'
                : 'from-emerald-400 to-teal-600'
            }
            index={idx}
            loading={regionsLoading}
          />
        ))}
      </div>

      {/* Two Column: Revenue by Region & Profit by Region Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <ChartCard
            title="Revenue Contribution by Region"
            subtitle="Gross sales generated per geographic division"
            loading={regionsLoading}
          >
            <BarChart
              data={
                regionsSummary?.map((r) => ({
                  name: r.region,
                  value: r.revenue,
                })) || []
              }
              dataKey="value"
              name="Revenue"
              orientation="horizontal"
              isCurrency
            />
          </ChartCard>
        </div>

        <div className="lg:col-span-6">
          <ChartCard
            title="Net Profit by Region"
            subtitle="Bottom-line earnings generated per geographic division"
            loading={regionsLoading}
          >
            <BarChart
              data={
                regionsSummary?.map((r) => ({
                  name: r.region,
                  value: r.profit,
                })) || []
              }
              dataKey="value"
              name="Profit"
              color="#06B6D4"
              orientation="horizontal"
              isCurrency
            />
          </ChartCard>
        </div>
      </div>

      {/* Regional City/State Drilldown Chart */}
      <ChartCard
        title={`Geographic Drilldown: ${selectedRegion} Cities`}
        subtitle="Individual city sales volumes within selected territory"
        loading={stateLoading}
        action={
          <div className="flex items-center gap-1 bg-surface-2 p-1 rounded-xl border border-border-default overflow-x-auto max-w-full">
            <button
              onClick={() => setSelectedRegion('All')}
              className={clsx(
                'px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer',
                selectedRegion === 'All'
                  ? 'bg-accent-primary text-white shadow-sm'
                  : 'text-tx-secondary hover:text-tx-primary'
              )}
            >
              All
            </button>
            {regionsSummary?.map((r) => (
              <button
                key={r.region}
                onClick={() => setSelectedRegion(r.region)}
                className={clsx(
                  'px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer',
                  selectedRegion === r.region
                    ? 'bg-accent-primary text-white shadow-sm'
                    : 'text-tx-secondary hover:text-tx-primary'
                )}
              >
                {r.region}
              </button>
            ))}
          </div>
        }
      >
        <BarChart
          data={
            stateData?.slice(0, 15).map((s) => ({
              name: s.state,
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

      {/* All Cities / States Summary Table */}
      <DataTable
        title="Territory Performance Table"
        columns={stateColumns}
        data={stateData || []}
        fileName="regional_sales.csv"
        loading={stateLoading}
      />
    </div>
  )
}

export default Regions
