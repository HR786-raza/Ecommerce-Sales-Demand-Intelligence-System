import { format, parseISO, isValid } from 'date-fns'

/**
 * Format currency values in compact ($2.3M, $286K) or standard ($2,297,200) representation
 */
export function formatCurrency(value: number | null | undefined, compact: boolean = false): string {
  if (value === null || value === undefined || isNaN(value)) return '$0'

  const absVal = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  if (compact) {
    if (absVal >= 1_000_000) {
      return `${sign}$${(absVal / 1_000_000).toFixed(1)}M`
    }
    if (absVal >= 1_000) {
      return `${sign}$${(absVal / 1_000).toFixed(absVal >= 100_000 ? 0 : 1)}K`.replace('.0K', 'K')
    }
    return `${sign}$${Math.round(absVal)}`
  }

  return `${sign}$${Math.round(absVal).toLocaleString('en-US')}`
}

/**
 * Format percentage (e.g. 12.47 -> "12.5%")
 */
export function formatPct(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return '0.0%'
  return `${value.toFixed(1)}%`
}

/**
 * Format delta growth rate (e.g. +8.3 -> { text: "▲ +8.3%", positive: true })
 */
export function formatDelta(value: number | null | undefined): { text: string; positive: boolean } {
  if (value === null || value === undefined || isNaN(value)) {
    return { text: '0.0%', positive: true }
  }

  const positive = value >= 0
  const arrow = positive ? '▲' : '▼'
  const plus = positive ? '+' : ''
  return {
    text: `${arrow} ${plus}${value.toFixed(1)}%`,
    positive,
  }
}

/**
 * Format integer counts with locale commas (e.g. 5420 -> "5,420")
 */
export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return '0'
  return Math.round(value).toLocaleString('en-US')
}

/**
 * Format date string into readable formats
 */
export function formatDate(
  dateStr: string | null | undefined,
  formatType: 'short' | 'long' | 'month' = 'short'
): string {
  if (!dateStr) return ''

  try {
    const date = typeof dateStr === 'string' ? parseISO(dateStr) : new Date(dateStr)
    if (!isValid(date)) return dateStr

    switch (formatType) {
      case 'short':
        return format(date, 'MMM d, yyyy')
      case 'long':
        return format(date, 'MMMM d, yyyy')
      case 'month':
        return format(date, 'MMM yyyy')
      default:
        return format(date, 'MMM d, yyyy')
    }
  } catch {
    return dateStr
  }
}
