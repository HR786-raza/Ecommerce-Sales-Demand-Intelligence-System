import React from 'react'
import { Menu, Filter, Sun, Moon } from 'lucide-react'
import { useThemeStore } from '../../store/themeStore'
import { useFilterStore, countActiveFilters } from '../../store/filterStore'

export interface TopBarProps {
  onOpenMobileNav: () => void
  onOpenFilterSheet: () => void
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenMobileNav,
  onOpenFilterSheet,
}) => {
  const { theme, toggle } = useThemeStore()
  const filters = useFilterStore()
  const activeCount = countActiveFilters(filters)

  return (
    <header className="md:hidden sticky top-0 z-20 h-14 bg-surface-1/90 backdrop-blur-md border-b border-border-default px-4 flex items-center justify-between">
      {/* Left: Mobile Navigation Drawer Hamburger */}
      <button
        onClick={onOpenMobileNav}
        className="p-2 -ml-2 rounded-xl text-tx-secondary hover:text-tx-primary hover:bg-surface-2 transition-colors cursor-pointer"
        aria-label="Open Navigation Menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Center: Brand Name */}
      <div className="font-display font-black text-base bg-gradient-to-r from-accent-primary via-accent-secondary to-accent-tertiary bg-clip-text text-transparent tracking-tight">
        E-COM INTEL
      </div>

      {/* Right: Filters & Theme Toggle */}
      <div className="flex items-center gap-1.5 -mr-1">
        <button
          onClick={onOpenFilterSheet}
          className="relative p-2 rounded-xl text-tx-secondary hover:text-tx-primary hover:bg-surface-2 transition-colors cursor-pointer"
          aria-label="Open Filters"
        >
          <Filter className="w-4 h-4 text-accent-primary" />
          {activeCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-accent-primary text-white text-[9px] font-bold flex items-center justify-center">
              {activeCount}
            </span>
          )}
        </button>

        <button
          onClick={toggle}
          className="p-2 rounded-xl text-tx-secondary hover:text-tx-primary hover:bg-surface-2 transition-colors cursor-pointer"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-accent-warm" />
          ) : (
            <Moon className="w-4 h-4 text-accent-primary" />
          )}
        </button>
      </div>
    </header>
  )
}
