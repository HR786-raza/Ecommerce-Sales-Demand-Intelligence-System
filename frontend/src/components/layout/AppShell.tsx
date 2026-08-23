import React, { useState } from 'react'
import { Outlet as RouterOutlet, useLocation as useRouterLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Users,
  MapPin,
  Percent,
  CalendarDays,
  LineChart,
  Sparkles,
  X,
} from 'lucide-react'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { MobileNav } from './MobileNav'
import { FilterPanel } from './FilterPanel'
import { pageVariant } from '../../utils/motionVariants'
import { clsx } from 'clsx'

export const AppShell: React.FC = () => {
  const location = useRouterLocation()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [filterSheetOpen, setFilterSheetOpen] = useState(false)

  const secondaryNavItems = [
    { to: '/customers', label: 'Customer Analytics', icon: Users },
    { to: '/regions', label: 'Regional Sales', icon: MapPin },
    { to: '/discounts', label: 'Discount Analysis', icon: Percent },
    { to: '/seasonality', label: 'Seasonality Insights', icon: CalendarDays },
    { to: '/forecasting', label: 'Sales Forecasting (ML)', icon: LineChart },
    { to: '/demand', label: 'Demand Forecast (ML)', icon: Sparkles },
  ]

  return (
    <div className="min-h-screen bg-surface-base text-tx-primary flex flex-col md:flex-row antialiased relative">
      {/* Desktop & Tablet Sidebar */}
      <Sidebar />

      {/* Mobile TopBar */}
      <TopBar
        onOpenMobileNav={() => setMobileNavOpen(true)}
        onOpenFilterSheet={() => setFilterSheetOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8 relative z-10">
        <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageVariant}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-full"
            >
              <RouterOutlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <MobileNav onOpenMore={() => setMobileNavOpen(true)} />

      {/* Mobile Drawer (More Pages) */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />

            {/* Bottom Sheet Drawer */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className="relative bg-surface-1 border-t border-border-default rounded-t-3xl p-6 shadow-elevated z-10 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-border-default/60">
                <h3 className="font-display font-bold text-base text-tx-primary">
                  Navigation Menu
                </h3>
                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1 rounded-lg text-tx-muted hover:text-tx-primary hover:bg-surface-2 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {secondaryNavItems.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.to

                  return (
                    <a
                      key={item.to}
                      href={item.to}
                      onClick={(e) => {
                        e.preventDefault()
                        window.history.pushState({}, '', item.to)
                        window.dispatchEvent(new PopStateEvent('popstate'))
                        setMobileNavOpen(false)
                      }}
                      className={clsx(
                        'flex items-center gap-3 p-3 rounded-xl border text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-accent-primary/15 text-accent-primary border-accent-primary/30 font-semibold'
                          : 'bg-surface-2/60 text-tx-secondary border-border-subtle hover:bg-surface-2 hover:text-tx-primary'
                      )}
                    >
                      <Icon className="w-4 h-4 text-accent-primary flex-shrink-0" />
                      <span>{item.label}</span>
                    </a>
                  )
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Filter Bottom Sheet */}
      <AnimatePresence>
        {filterSheetOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFilterSheetOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className="relative bg-surface-1 border-t border-border-default rounded-t-3xl shadow-elevated z-10 max-h-[90vh] overflow-y-auto"
            >
              <FilterPanel mobile onClose={() => setFilterSheetOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
