import React from 'react'
import { motion } from 'framer-motion'
import { SearchX } from 'lucide-react'
import { scaleIn } from '../../utils/motionVariants'
import { clsx } from 'clsx'

export interface EmptyStateProps {
  title?: string
  message?: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No data matches these filters',
  message = 'Try widening your date range or removing active filters to see results.',
  actionLabel = 'Reset all filters',
  onAction,
  className,
}) => {
  return (
    <motion.div
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      className={clsx(
        'flex flex-col items-center justify-center py-12 px-6 text-center border border-dashed border-border-default rounded-2xl bg-surface-1/40',
        className
      )}
    >
      <div className="w-12 h-12 rounded-2xl bg-surface-2 border border-border-default flex items-center justify-center mb-3 shadow-inner">
        <SearchX className="w-6 h-6 text-tx-muted" />
      </div>
      <h3 className="text-base font-semibold text-tx-primary mb-1">{title}</h3>
      <p className="text-sm text-tx-secondary max-w-sm mb-4 leading-relaxed">{message}</p>
      {onAction && (
        <button
          onClick={onAction}
          className="text-sm font-medium text-accent-primary hover:text-accent-secondary hover:underline cursor-pointer transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  )
}
