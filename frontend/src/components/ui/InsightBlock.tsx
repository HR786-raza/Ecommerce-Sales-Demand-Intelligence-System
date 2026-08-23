import React from 'react'
import { Lightbulb } from 'lucide-react'
import { clsx } from 'clsx'

export interface InsightBlockProps {
  text?: string | null
  className?: string
}

export const InsightBlock: React.FC<InsightBlockProps> = ({ text, className }) => {
  if (!text || !text.trim()) return null

  return (
    <div
      className={clsx(
        'flex items-start gap-3 p-3.5 rounded-xl border-l-[3px] border-l-accent-primary bg-[var(--gradient-card)] border border-border-subtle/50 text-sm text-tx-secondary italic',
        className
      )}
    >
      <Lightbulb className="w-4 h-4 text-accent-primary flex-shrink-0 mt-0.5 not-italic" />
      <div className="leading-relaxed">
        <span className="font-semibold text-tx-primary not-italic mr-1.5">Insight:</span>
        {text}
      </div>
    </div>
  )
}
