import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { sidebarItemVariant } from '../../utils/motionVariants'
import { clsx } from 'clsx'

export interface NavItemProps {
  to: string
  icon: LucideIcon
  label: string
  index: number
  isCollapsed?: boolean
  onClick?: () => void
}

export const NavItem: React.FC<NavItemProps> = ({
  to,
  icon: Icon,
  label,
  index,
  isCollapsed = false,
  onClick,
}) => {
  const location = useLocation()
  const isActive = location.pathname === to

  return (
    <motion.div
      custom={index}
      variants={sidebarItemVariant}
      initial="hidden"
      animate="visible"
    >
      <NavLink
        to={to}
        onClick={onClick}
        title={isCollapsed ? label : undefined}
        className={({ isActive: linkActive }) =>
          clsx(
            'group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 select-none',
            isCollapsed && 'justify-center px-2',
            linkActive || isActive
              ? 'bg-accent-primary/10 text-accent-primary border border-accent-primary/25 shadow-[0_0_15px_rgba(99,102,241,0.15)] font-semibold'
              : 'text-tx-secondary hover:text-tx-primary hover:bg-surface-2/60'
          )
        }
      >
        <Icon className={clsx('w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-110', (isActive) ? 'text-accent-primary' : 'text-tx-muted group-hover:text-tx-secondary')} />
        
        {!isCollapsed && (
          <span className="truncate flex-1 tracking-tight">{label}</span>
        )}

        {/* Right Active Accent Bar */}
        {!isCollapsed && isActive && (
          <div className="w-1.5 h-4 rounded-full bg-gradient-to-b from-accent-primary to-accent-secondary" />
        )}
      </NavLink>
    </motion.div>
  )
}
