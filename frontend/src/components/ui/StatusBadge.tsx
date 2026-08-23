import React from 'react'
import { clsx } from 'clsx'

export interface StatusBadgeProps {
  status: 'Critical' | 'Low Stock' | 'Healthy' | string
  className?: string
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const norm = status?.trim() || 'Healthy'

  const getConfig = () => {
    switch (norm) {
      case 'Critical':
        return {
          bg: 'bg-rose-500/12',
          text: 'text-rose-400',
          border: 'border-rose-500/25',
          dotBg: 'bg-rose-500',
          animateDot: true,
        }
      case 'Low Stock':
        return {
          bg: 'bg-amber-500/12',
          text: 'text-amber-400',
          border: 'border-amber-500/25',
          dotBg: 'bg-amber-500',
          animateDot: false,
        }
      case 'Healthy':
      default:
        return {
          bg: 'bg-cyan-500/12',
          text: 'text-cyan-400',
          border: 'border-cyan-500/25',
          dotBg: 'bg-cyan-500',
          animateDot: false,
        }
    }
  }

  const conf = getConfig()

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase border select-none',
        conf.bg,
        conf.text,
        conf.border,
        className
      )}
    >
      <span
        className={clsx(
          'w-1.5 h-1.5 rounded-full flex-shrink-0',
          conf.dotBg,
          conf.animateDot && 'animate-[statusBlink_1.4s_ease_infinite]'
        )}
      />
      {norm}
    </span>
  )
}
