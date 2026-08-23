import React from 'react'
import { motion } from 'framer-motion'
import { LucideIcon } from 'lucide-react'
import { cardVariant, numberVariant } from '../../utils/motionVariants'
import { Skeleton } from './Skeleton'
import { clsx } from 'clsx'

export interface KPICardProps {
  label: string
  value: string | number
  delta?: string
  deltaPositive?: boolean
  subtext?: string
  icon?: LucideIcon
  gradientClass?: string
  index?: number
  loading?: boolean
  className?: string
}

export const KPICard: React.FC<KPICardProps> = ({
  label,
  value,
  delta,
  deltaPositive = true,
  subtext = 'vs previous period',
  icon: Icon,
  gradientClass = 'from-accent-primary to-accent-secondary',
  index = 0,
  loading = false,
  className,
}) => {
  if (loading) {
    return <Skeleton variant="kpi" className={className} />
  }

  return (
    <motion.div
      custom={index}
      variants={cardVariant}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className={clsx(
        'group relative overflow-hidden rounded-2xl bg-surface-1 border border-border-default hover:border-border-accent shadow-card hover:shadow-glow-accent transition-all duration-300 flex flex-col justify-between p-5',
        className
      )}
    >
      {/* Top Accent Gradient Stripe (2px) */}
      <div
        className={clsx(
          'absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r',
          gradientClass
        )}
      />

      {/* Header & Icon */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-tx-secondary group-hover:text-tx-primary transition-colors">
          {label}
        </span>
        {Icon && (
          <div className="p-2 rounded-xl bg-surface-2/60 text-tx-muted group-hover:text-accent-primary transition-colors">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Main KPI Value */}
      <motion.div
        variants={numberVariant}
        className="font-display text-2xl lg:text-3xl font-extrabold text-tx-primary tracking-tight mb-2 truncate"
      >
        {value}
      </motion.div>

      {/* Footer Delta / Subtext */}
      <div className="flex items-center gap-1.5 text-xs text-tx-muted mt-auto pt-1">
        {delta && (
          <span
            className={clsx(
              'font-semibold inline-flex items-center',
              deltaPositive ? 'text-accent-tertiary' : 'text-accent-danger'
            )}
          >
            {delta}
          </span>
        )}
        <span className="truncate text-tx-muted text-[11px]">{subtext}</span>
      </div>
    </motion.div>
  )
}
