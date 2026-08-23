import React, { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { useInventoryTable } from '../hooks/useInventory'
import { DataTable } from '../components/ui/DataTable'
import { StatusBadge } from '../components/ui/StatusBadge'
import { Button } from '../components/ui/Button'
import { InventoryItem } from '../api/client'
import { formatNumber } from '../utils/format'
import { AlertTriangle, Clock, CheckCircle2 } from 'lucide-react'
import { clsx } from 'clsx'

export const Inventory: React.FC = () => {
  const [leadTime, setLeadTime] = useState<number>(7)
  const [statusFilter, setStatusFilter] = useState<string>('All')

  const { data: invData, isLoading } = useInventoryTable(leadTime)

  const rawProducts = invData?.products || []
  const filteredProducts =
    statusFilter === 'All'
      ? rawProducts
      : rawProducts.filter((p) => p.status.toLowerCase() === statusFilter.toLowerCase())

  const inventoryColumns: ColumnDef<InventoryItem>[] = [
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
      accessorKey: 'current_stock',
      header: 'Current Stock',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-tx-primary">
          {formatNumber(row.original.current_stock)}
        </span>
      ),
    },
    {
      accessorKey: 'avg_daily_demand',
      header: 'Avg Daily Demand',
      cell: ({ row }) => (
        <span className="font-mono text-tx-secondary">{row.original.avg_daily_demand} / day</span>
      ),
    },
    {
      accessorKey: 'forecast_7d',
      header: '7D Demand',
      cell: ({ row }) => formatNumber(row.original.forecast_7d),
    },
    {
      accessorKey: 'forecast_30d',
      header: '30D Demand',
      cell: ({ row }) => formatNumber(row.original.forecast_30d),
    },
    {
      accessorKey: 'status',
      header: 'Stock Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'recommended_qty',
      header: 'Recommended Order',
      cell: ({ row }) => (
        <span
          className={clsx(
            'font-mono font-bold',
            row.original.recommended_qty > 0 ? 'text-accent-primary' : 'text-tx-muted'
          )}
        >
          {row.original.recommended_qty > 0
            ? `+${formatNumber(row.original.recommended_qty)} units`
            : '—'}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1 border-b border-border-default/40">
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-tx-primary tracking-tight">
          Inventory Intelligence & Restock Planning
        </h1>
        <p className="text-xs sm:text-sm text-tx-secondary mt-0.5">
          Automated safety stock, reorder point thresholds, and supply chain replenishment alerts
        </p>
      </div>

      {/* Simulated Data Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3.5 text-xs text-amber-300">
        <AlertTriangle className="w-5 h-5 text-accent-warm flex-shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold text-amber-200 uppercase tracking-wider block mb-0.5">
            Operational Simulation Notice
          </span>
          {invData?.disclaimer ||
            'Inventory stock levels are simulated from historical transaction velocity for operational demonstration.'}
        </div>
      </div>

      {/* Control Bar: Status Filter Buttons & Lead Time Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-1 p-4 rounded-2xl border border-border-default shadow-card">
        {/* Status Filter Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-tx-secondary mr-1">Status Filter:</span>
          {['All', 'Critical', 'Low Stock', 'Healthy'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={clsx(
                'px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer select-none',
                statusFilter === st
                  ? 'bg-accent-primary text-white shadow-sm'
                  : 'bg-surface-2 text-tx-secondary hover:text-tx-primary hover:bg-surface-3 border border-border-default'
              )}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Lead Time Slider */}
        <div className="flex items-center gap-3">
          <Clock className="w-4 h-4 text-accent-primary flex-shrink-0" />
          <span className="text-xs font-semibold text-tx-secondary whitespace-nowrap">
            Supplier Lead Time:
          </span>
          <div className="flex items-center gap-1 bg-surface-2 p-1 rounded-xl border border-border-default">
            {[3, 5, 7, 10, 14].map((lt) => (
              <button
                key={lt}
                onClick={() => setLeadTime(lt)}
                className={clsx(
                  'px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer',
                  leadTime === lt
                    ? 'bg-accent-primary text-white shadow-sm'
                    : 'text-tx-secondary hover:text-tx-primary'
                )}
              >
                {lt}d
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Inventory Table with Expandable Sub-Row */}
      <DataTable
        title={`Inventory Replenishment Roster (${leadTime}-Day Lead Time)`}
        columns={inventoryColumns}
        data={filteredProducts}
        fileName="inventory_recommendations.csv"
        loading={isLoading}
        searchPlaceholder="Filter items by product name..."
        renderSubComponent={(item) => (
          <div className="p-4 rounded-xl bg-surface-1 border border-border-default grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Stock Level vs Reorder Point Progress */}
            <div>
              <div className="text-[11px] font-bold uppercase text-tx-muted mb-2">
                Stock Level vs Reorder Threshold
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span>Current: {item.current_stock}</span>
                  <span>Reorder Point: {item.reorder_point}</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-3 overflow-hidden">
                  <div
                    className={clsx(
                      'h-full transition-all duration-500 rounded-full',
                      item.status === 'Critical'
                        ? 'bg-accent-danger'
                        : item.status === 'Low Stock'
                        ? 'bg-accent-warm'
                        : 'bg-accent-tertiary'
                    )}
                    style={{
                      width: `${Math.min(
                        100,
                        (item.current_stock / Math.max(item.reorder_point, 1)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Formula Breakdown */}
            <div>
              <div className="text-[11px] font-bold uppercase text-tx-muted mb-1">
                Safety Stock & Demand Math
              </div>
              <p className="text-tx-secondary text-[11px] leading-relaxed">
                Safety Stock: <span className="font-mono text-tx-primary">{item.safety_stock} units</span>
                <br />
                Reorder Point: <span className="font-mono text-tx-primary">({item.avg_daily_demand} × {leadTime}d) + {item.safety_stock} = {item.reorder_point}</span>
              </p>
            </div>

            {/* Action Box */}
            <div className="flex items-center justify-end">
              {item.recommended_qty > 0 ? (
                <Button variant="primary" size="sm">
                  Draft Restock Order ({item.recommended_qty} Units)
                </Button>
              ) : (
                <div className="flex items-center gap-1.5 text-accent-tertiary text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Stock Optimal
                </div>
              )}
            </div>
          </div>
        )}
      />
    </div>
  )
}

export default Inventory
