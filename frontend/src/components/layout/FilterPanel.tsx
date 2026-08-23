import React from 'react'
import {
  Calendar,
  MapPin,
  Tag,
  Users,
  RotateCcw,
  X,
  Filter,
} from 'lucide-react'
import { useFilterStore, countActiveFilters } from '../../store/filterStore'
import { useFilters } from '../../hooks/useFilters'
import { Button } from '../ui/Button'
import { clsx } from 'clsx'

export interface FilterPanelProps {
  mobile?: boolean
  onClose?: () => void
  className?: string
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  mobile = false,
  onClose,
  className,
}) => {
  const filters = useFilterStore()
  const { data: filterOptions } = useFilters()

  const activeCount = countActiveFilters(filters)

  // Default fallback options if API is still loading
  const availableRegions = filterOptions?.regions || [
    'Dhaka',
    'Chattogram',
    'Sylhet',
    'Khulna',
    'Rajshahi',
    'Barishal',
    'Rangpur',
    'Mymensingh',
  ]

  const availableCategories = filterOptions?.categories || [
    'Electronics',
    'Fashion',
    'Home & Kitchen',
    'Books',
    'Sports',
    'Grocery',
  ]

  const availableSegments = filterOptions?.segments || [
    'Consumer',
    'Corporate',
    'Home Office',
    'New',
    'Returning',
  ]

  const availableSubCategories = filters.categories.length > 0 && filterOptions?.subcategories
    ? Array.from(
        new Set(
          filters.categories.flatMap((cat) => filterOptions.subcategories[cat] || [])
        )
      )
    : []

  const handleRegionToggle = (region: string) => {
    if (filters.regions.includes(region)) {
      filters.setRegions(filters.regions.filter((r) => r !== region))
    } else {
      filters.setRegions([...filters.regions, region])
    }
  }

  const handleSegmentToggle = (segment: string) => {
    if (filters.segments.includes(segment)) {
      filters.setSegments(filters.segments.filter((s) => s !== segment))
    } else {
      filters.setSegments([...filters.segments, segment])
    }
  }

  return (
    <div
      className={clsx(
        'flex flex-col gap-4 text-xs',
        mobile ? 'p-6 bg-surface-1' : 'p-4 rounded-2xl bg-surface-1/60 border border-border-default',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-border-default/60">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-accent-primary" />
          <span className="font-sans text-xs font-bold uppercase tracking-wider text-tx-primary">
            Filters
          </span>
          {activeCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent-primary/20 text-accent-primary border border-accent-primary/30">
              {activeCount} active
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeCount > 0 && (
            <button
              onClick={() => filters.resetFilters()}
              className="text-[11px] font-medium text-accent-primary hover:text-accent-secondary flex items-center gap-1 transition-colors cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}

          {mobile && onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-surface-2 text-tx-muted hover:text-tx-primary transition-colors cursor-pointer"
              aria-label="Close filters"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Date Range Section */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-tx-secondary tracking-wider">
          <Calendar className="w-3.5 h-3.5 text-tx-muted" /> Date Range
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-[10px] text-tx-muted block mb-0.5">Start Date</span>
            <input
              type="date"
              value={filters.dateStart || ''}
              onChange={(e) => filters.setDateStart(e.target.value || null)}
              className="w-full px-2.5 py-1.5 text-xs bg-surface-2 border border-border-default rounded-xl text-tx-primary focus:outline-none focus:border-border-accent"
            />
          </div>
          <div>
            <span className="text-[10px] text-tx-muted block mb-0.5">End Date</span>
            <input
              type="date"
              value={filters.dateEnd || ''}
              onChange={(e) => filters.setDateEnd(e.target.value || null)}
              className="w-full px-2.5 py-1.5 text-xs bg-surface-2 border border-border-default rounded-xl text-tx-primary focus:outline-none focus:border-border-accent"
            />
          </div>
        </div>
      </div>

      {/* Region Multi-Select Pills */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-tx-secondary tracking-wider">
          <MapPin className="w-3.5 h-3.5 text-tx-muted" /> Region / City
        </label>
        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
          <button
            onClick={() => filters.setRegions([])}
            className={clsx(
              'px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer',
              filters.regions.length === 0
                ? 'bg-accent-primary text-white border-accent-primary font-semibold shadow-sm'
                : 'bg-surface-2 text-tx-secondary border-border-default hover:bg-surface-3'
            )}
          >
            All
          </button>
          {availableRegions.map((region) => {
            const isSelected = filters.regions.includes(region)
            return (
              <button
                key={region}
                onClick={() => handleRegionToggle(region)}
                className={clsx(
                  'px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-accent-primary text-white border-accent-primary font-semibold shadow-sm'
                    : 'bg-surface-2 text-tx-secondary border-border-default hover:bg-surface-3'
                )}
              >
                {region}
              </button>
            )
          })}
        </div>
      </div>

      {/* Category Dropdown */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-tx-secondary tracking-wider">
          <Tag className="w-3.5 h-3.5 text-tx-muted" /> Category
        </label>
        <select
          value={filters.categories[0] || ''}
          onChange={(e) =>
            filters.setCategories(e.target.value ? [e.target.value] : [])
          }
          className="w-full px-2.5 py-1.5 text-xs bg-surface-2 border border-border-default rounded-xl text-tx-primary focus:outline-none focus:border-border-accent cursor-pointer"
        >
          <option value="">All Categories</option>
          {availableCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Sub-Category Dropdown (Cascading) */}
      {availableSubCategories.length > 0 && (
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold uppercase text-tx-secondary tracking-wider block">
            Sub-Category
          </label>
          <select
            value={filters.subCategories[0] || ''}
            onChange={(e) =>
              filters.setSubCategories(e.target.value ? [e.target.value] : [])
            }
            className="w-full px-2.5 py-1.5 text-xs bg-surface-2 border border-border-default rounded-xl text-tx-primary focus:outline-none focus:border-border-accent cursor-pointer"
          >
            <option value="">All Sub-Categories</option>
            {availableSubCategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Customer Segment Multi-Select Pills */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-tx-secondary tracking-wider">
          <Users className="w-3.5 h-3.5 text-tx-muted" /> Segment
        </label>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => filters.setSegments([])}
            className={clsx(
              'px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer',
              filters.segments.length === 0
                ? 'bg-accent-primary text-white border-accent-primary font-semibold shadow-sm'
                : 'bg-surface-2 text-tx-secondary border-border-default hover:bg-surface-3'
            )}
          >
            All
          </button>
          {availableSegments.map((seg) => {
            const isSelected = filters.segments.includes(seg)
            return (
              <button
                key={seg}
                onClick={() => handleSegmentToggle(seg)}
                className={clsx(
                  'px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-accent-primary text-white border-accent-primary font-semibold shadow-sm'
                    : 'bg-surface-2 text-tx-secondary border-border-default hover:bg-surface-3'
                )}
              >
                {seg}
              </button>
            )
          })}
        </div>
      </div>

      {mobile && (
        <Button
          variant="primary"
          size="md"
          className="mt-2 w-full"
          onClick={onClose}
        >
          Apply Filters
        </Button>
      )}
    </div>
  )
}
