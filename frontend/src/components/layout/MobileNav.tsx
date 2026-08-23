import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  TrendingUp,
  Package,
  Boxes,
  MoreHorizontal,
} from 'lucide-react'
import { clsx } from 'clsx'

export interface MobileNavProps {
  onOpenMore: () => void
}

export const MobileNav: React.FC<MobileNavProps> = ({ onOpenMore }) => {
  const location = useLocation()

  const tabs = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/sales', label: 'Sales', icon: TrendingUp },
    { to: '/products', label: 'Products', icon: Package },
    { to: '/inventory', label: 'Inventory', icon: Boxes },
  ]

  const isMoreActive = ![
    '/',
    '/sales',
    '/products',
    '/inventory',
  ].includes(location.pathname)

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-surface-1/95 backdrop-blur-lg border-t border-border-default px-2 flex items-center justify-around">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = location.pathname === tab.to

        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={clsx(
              'flex flex-col items-center justify-center flex-1 py-1.5 gap-1 select-none transition-colors relative',
              isActive
                ? 'text-accent-primary font-semibold'
                : 'text-tx-muted hover:text-tx-secondary'
            )}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">{tab.label}</span>
            {isActive && (
              <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-accent-primary" />
            )}
          </NavLink>
        )
      })}

      {/* More Button */}
      <button
        onClick={onOpenMore}
        className={clsx(
          'flex flex-col items-center justify-center flex-1 py-1.5 gap-1 select-none transition-colors relative cursor-pointer',
          isMoreActive
            ? 'text-accent-primary font-semibold'
            : 'text-tx-muted hover:text-tx-secondary'
        )}
      >
        <MoreHorizontal className="w-5 h-5" />
        <span className="text-[10px] tracking-tight">More</span>
        {isMoreActive && (
          <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-accent-primary" />
        )}
      </button>
    </nav>
  )
}
