import React, { useState } from 'react'
import {
  LayoutDashboard,
  TrendingUp,
  Package,
  Users,
  MapPin,
  Percent,
  CalendarDays,
  LineChart,
  Sparkles,
  Boxes,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react'
import { NavItem } from './NavItem'
import { FilterPanel } from './FilterPanel'
import { useThemeStore } from '../../store/themeStore'
import { countActiveFilters, useFilterStore } from '../../store/filterStore'
import { clsx } from 'clsx'

export interface SidebarProps {
  className?: string
}

export const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const { theme, toggle } = useThemeStore()
  const filters = useFilterStore()
  const activeFilterCount = countActiveFilters(filters)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [showFilterDrawer, setShowFilterDrawer] = useState(false)

  const analyticsNav = [
    { to: '/', icon: LayoutDashboard, label: 'Overview' },
    { to: '/sales', icon: TrendingUp, label: 'Sales Analytics' },
    { to: '/products', icon: Package, label: 'Product Performance' },
    { to: '/customers', icon: Users, label: 'Customer Analytics' },
    { to: '/regions', icon: MapPin, label: 'Regional Sales' },
    { to: '/discounts', icon: Percent, label: 'Discount Analysis' },
    { to: '/seasonality', icon: CalendarDays, label: 'Seasonality' },
  ]

  const mlNav = [
    { to: '/forecasting', icon: LineChart, label: 'Sales Forecasting' },
    { to: '/demand', icon: Sparkles, label: 'Demand Forecast' },
    { to: '/inventory', icon: Boxes, label: 'Inventory Intelligence' },
  ]

  return (
    <aside
      className={clsx(
        'hidden md:flex flex-col flex-shrink-0 h-screen sticky top-0 bg-surface-1/95 border-r border-border-default backdrop-blur-xl z-30 transition-all duration-300',
        isCollapsed ? 'w-[72px]' : 'w-[260px]',
        className
      )}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-border-default/60 flex items-center justify-between">
        {!isCollapsed ? (
          <div>
            <span className="font-display font-extrabold text-lg tracking-tight bg-gradient-to-r from-accent-primary via-accent-secondary to-accent-tertiary bg-clip-text text-transparent">
              E-COM INTEL
            </span>
            <span className="block text-[9px] uppercase tracking-widest font-bold text-tx-muted">
              Demand Intelligence
            </span>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-accent-primary/20 border border-accent-primary/40 flex items-center justify-center mx-auto text-accent-primary font-display font-black text-sm">
            E
          </div>
        )}

        {/* Collapse Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex p-1.5 rounded-lg text-tx-muted hover:text-tx-primary hover:bg-surface-2 transition-colors cursor-pointer"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation Links (Scrollable) */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Core Analytics Section */}
        <div>
          {!isCollapsed && (
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-tx-muted">
              Core Analytics
            </div>
          )}
          <div className="space-y-1">
            {analyticsNav.map((item, idx) => (
              <NavItem
                key={item.to}
                to={item.to}
                icon={item.icon}
                label={item.label}
                index={idx}
                isCollapsed={isCollapsed}
              />
            ))}
          </div>
        </div>

        {/* ML & Intelligence Section */}
        <div>
          {!isCollapsed && (
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-tx-muted flex items-center justify-between">
              <span>ML Intelligence</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-accent-primary/10 text-accent-primary font-semibold">
                Phase 2
              </span>
            </div>
          )}
          <div className="space-y-1">
            {mlNav.map((item, idx) => (
              <NavItem
                key={item.to}
                to={item.to}
                icon={item.icon}
                label={item.label}
                index={idx + 7}
                isCollapsed={isCollapsed}
              />
            ))}
          </div>
        </div>

        {/* Desktop Filter Panel Toggle / Section */}
        {!isCollapsed && (
          <div className="pt-2 border-t border-border-subtle/50">
            <button
              onClick={() => setShowFilterDrawer(!showFilterDrawer)}
              className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-tx-secondary hover:text-tx-primary hover:bg-surface-2 rounded-xl border border-border-default/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-accent-primary" />
                <span>Filters</span>
              </div>
              {activeFilterCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent-primary text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {showFilterDrawer && (
              <div className="mt-2">
                <FilterPanel />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sidebar Footer: Theme Toggle & Version */}
      <div className="p-3 border-t border-border-default/60 bg-surface-1/60 flex flex-col gap-2">
        <button
          onClick={toggle}
          className={clsx(
            'w-full flex items-center gap-3 p-2.5 rounded-xl border border-border-default bg-surface-2 hover:bg-surface-3 text-tx-primary text-xs font-medium transition-colors cursor-pointer',
            isCollapsed && 'justify-center'
          )}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-accent-warm flex-shrink-0" />
          ) : (
            <Moon className="w-4 h-4 text-accent-primary flex-shrink-0" />
          )}
          {!isCollapsed && (
            <span className="truncate">
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          )}
        </button>

        {!isCollapsed && (
          <div className="text-center text-[10px] text-tx-muted font-mono tracking-tight pt-1">
            v1.0 · Phase 1 & 2
          </div>
        )}
      </div>
    </aside>
  )
}
