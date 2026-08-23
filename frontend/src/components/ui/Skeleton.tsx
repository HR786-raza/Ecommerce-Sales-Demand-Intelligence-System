import React from 'react'
import { clsx } from 'clsx'

export interface SkeletonProps {
  variant?: 'kpi' | 'chart' | 'table-row' | 'text' | 'custom'
  count?: number
  className?: string
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  count = 1,
  className,
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'kpi':
        return 'h-[120px] w-full rounded-2xl'
      case 'chart':
        return 'h-[320px] w-full rounded-2xl'
      case 'table-row':
        return 'h-[44px] w-full rounded-lg'
      case 'text':
        return 'h-[14px] w-3/4 rounded'
      default:
        return 'rounded'
    }
  }

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={clsx(
            'skeleton relative overflow-hidden bg-surface-2',
            getVariantClasses(),
            className
          )}
          aria-hidden="true"
        />
      ))}
    </>
  )
}
