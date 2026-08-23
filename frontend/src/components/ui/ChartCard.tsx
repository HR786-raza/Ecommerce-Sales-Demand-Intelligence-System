import React from 'react'
import { clsx } from 'clsx'
import { InsightBlock } from './InsightBlock'
import { Skeleton } from './Skeleton'

export interface ChartCardProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
  insight?: string | null
  loading?: boolean
  children: React.ReactNode
  className?: string
  chartHeight?: string
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  action,
  insight,
  loading = false,
  children,
  className,
  chartHeight = 'h-[320px]',
}) => {
  return (
    <div
      className={clsx(
        'rounded-2xl bg-surface-1 border border-border-default shadow-card p-5 lg:p-6 flex flex-col justify-between transition-all duration-300',
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-sans text-base font-semibold text-tx-primary tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-tx-secondary mt-0.5">{subtitle}</p>
          )}
        </div>
        {action && <div className="flex items-center gap-2 flex-wrap">{action}</div>}
      </div>

      {/* Chart Body */}
      <div className={clsx('w-full relative', chartHeight)}>
        {loading ? (
          <Skeleton variant="chart" className="w-full h-full" />
        ) : (
          children
        )}
      </div>

      {/* Insight Footer */}
      {insight && !loading && (
        <div className="mt-4 pt-3 border-t border-border-subtle/60">
          <InsightBlock text={insight} />
        </div>
      )}
    </div>
  )
}
