import React, { useState, useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  ColumnDef,
  flexRender,
  SortingState,
} from '@tanstack/react-table'
import Papa from 'papaparse'
import {
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { tableRowVariant } from '../../utils/motionVariants'
import { Skeleton } from './Skeleton'
import { EmptyState } from './EmptyState'
import { Button } from './Button'
import { clsx } from 'clsx'

export interface DataTableProps<TData extends Record<string, any>> {
  columns: ColumnDef<TData, any>[]
  data: TData[]
  loading?: boolean
  fileName?: string
  title?: string
  searchPlaceholder?: string
  pageSize?: number
  onRowClick?: (row: TData) => void
  renderSubComponent?: (row: TData) => React.ReactNode
  className?: string
}

export function DataTable<TData extends Record<string, any>>({
  columns,
  data,
  loading = false,
  fileName = 'export.csv',
  title,
  searchPlaceholder = 'Search records...',
  pageSize = 10,
  onRowClick,
  renderSubComponent,
  className,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({})

  const tableData = useMemo(() => data || [], [data])

  const table = useReactTable({
    data: tableData,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize,
      },
    },
  })

  // Export CSV handler using papaparse
  const handleExportCSV = () => {
    if (!tableData.length) return
    const csv = Papa.unparse(tableData)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', fileName)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const toggleRowExpansion = (rowId: string) => {
    setExpandedRows((prev) => ({ ...prev, [rowId]: !prev[rowId] }))
  }

  return (
    <div
      className={clsx(
        'rounded-2xl bg-surface-1 border border-border-default shadow-card overflow-hidden flex flex-col',
        className
      )}
    >
      {/* Table Toolbar */}
      <div className="p-4 sm:p-5 border-b border-border-default/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-surface-1/80">
        <div>
          {title && (
            <h3 className="font-sans text-base font-semibold text-tx-primary tracking-tight">
              {title}
            </h3>
          )}
          <span className="text-xs text-tx-muted">
            {loading
              ? 'Loading data...'
              : `Showing ${table.getRowModel().rows.length} of ${tableData.length} records`}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Client-side Search Input */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-tx-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-surface-2 border border-border-default rounded-xl text-tx-primary placeholder:text-tx-muted focus:outline-none focus:border-border-accent focus:ring-1 focus:ring-accent-primary/30 transition-colors"
            />
          </div>

          {/* Export CSV Button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCSV}
            disabled={loading || tableData.length === 0}
            icon={Download}
          >
            Export
          </Button>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto min-h-[220px]">
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} variant="table-row" />
            ))}
          </div>
        ) : table.getRowModel().rows.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No records found"
              message={
                globalFilter
                  ? `No entries match "${globalFilter}". Try clearing your search.`
                  : 'No table data available for the current filter criteria.'
              }
              actionLabel={globalFilter ? 'Clear search' : undefined}
              onAction={globalFilter ? () => setGlobalFilter('') : undefined}
            />
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-border-default/80 bg-surface-2/40 text-[11px] font-bold text-tx-secondary uppercase tracking-wider sticky top-0 z-10"
                >
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort()
                    const isSorted = header.column.getIsSorted()

                    return (
                      <th
                        key={header.id}
                        className={clsx(
                          'py-3 px-4 font-semibold select-none',
                          canSort && 'cursor-pointer hover:text-tx-primary transition-colors'
                        )}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <div className="flex items-center gap-1.5">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {canSort && (
                            <span className="text-tx-muted">
                              {isSorted === 'asc' ? (
                                <ChevronUp className="w-3.5 h-3.5 text-accent-primary" />
                              ) : isSorted === 'desc' ? (
                                <ChevronDown className="w-3.5 h-3.5 text-accent-primary" />
                              ) : (
                                <ChevronsUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />
                              )}
                            </span>
                          )}
                        </div>
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-border-subtle/50 text-xs">
              <AnimatePresence initial={false}>
                {table.getRowModel().rows.map((row, index) => {
                  const isExpanded = expandedRows[row.id]

                  return (
                    <React.Fragment key={row.id}>
                      <motion.tr
                        custom={index}
                        variants={tableRowVariant}
                        initial="hidden"
                        animate="visible"
                        onClick={() => {
                          if (renderSubComponent) toggleRowExpansion(row.id)
                          if (onRowClick) onRowClick(row.original)
                        }}
                        className={clsx(
                          'transition-colors duration-150 group',
                          index % 2 === 0 ? 'bg-surface-1' : 'bg-surface-2/30',
                          'hover:bg-surface-3/50',
                          (onRowClick || renderSubComponent) && 'cursor-pointer'
                        )}
                      >
                        {row.getVisibleCells().map((cell) => {
                          const val = cell.getValue()
                          const isProfitLoss =
                            (cell.column.id.toLowerCase().includes('profit') ||
                              cell.column.id.toLowerCase().includes('margin')) &&
                            typeof val === 'number' &&
                            val < 0

                          return (
                            <td
                              key={cell.id}
                              className={clsx(
                                'py-3.5 px-4 font-mono text-tx-primary transition-colors',
                                isProfitLoss && 'text-accent-danger font-semibold'
                              )}
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </td>
                          )
                        })}
                      </motion.tr>

                      {/* Expandable sub-row */}
                      {renderSubComponent && isExpanded && (
                        <tr className="bg-surface-2/60 border-b border-border-default">
                          <td colSpan={columns.length} className="p-4">
                            {renderSubComponent(row.original)}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Controls */}
      {!loading && table.getPageCount() > 1 && (
        <div className="p-3.5 sm:px-5 border-t border-border-default/60 flex items-center justify-between gap-4 text-xs text-tx-secondary bg-surface-1/90">
          <div>
            Page <span className="font-semibold text-tx-primary">{table.getState().pagination.pageIndex + 1}</span> of{' '}
            <span className="font-semibold text-tx-primary">{table.getPageCount()}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="p-1.5 rounded-lg border border-border-default bg-surface-2 text-tx-secondary hover:text-tx-primary hover:bg-surface-3 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="p-1.5 rounded-lg border border-border-default bg-surface-2 text-tx-secondary hover:text-tx-primary hover:bg-surface-3 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
