export const PALETTE_CATEGORY: Record<string, string> = {
  Technology: '#6366F1', // indigo
  'Office Supplies': '#06B6D4', // cyan
  Furniture: '#F59E0B', // amber
  Electronics: '#6366F1',
  Fashion: '#EC4899', // pink
  'Home & Kitchen': '#F59E0B',
  Books: '#8B5CF6', // violet
  Sports: '#10B981', // emerald
  Grocery: '#06B6D4',
}

export const PALETTE_SEGMENT: Record<string, string> = {
  Consumer: '#6366F1',
  Corporate: '#8B5CF6',
  'Home Office': '#06B6D4',
  New: '#06B6D4',
  Returning: '#6366F1',
  'High Value': '#6366F1',
  Loyal: '#8B5CF6',
  'New Customers': '#06B6D4',
  'At Risk': '#F59E0B',
  'Low Value': '#94A3B8',
}

export const PALETTE_REGION: Record<string, string> = {
  East: '#6366F1',
  West: '#8B5CF6',
  Central: '#F59E0B',
  South: '#06B6D4',
  Dhaka: '#6366F1',
  Chattogram: '#8B5CF6',
  Sylhet: '#06B6D4',
  Khulna: '#F59E0B',
  Rajshahi: '#10B981',
  Barishal: '#EC4899',
  Rangpur: '#3B82F6',
  Mymensingh: '#14B8A6',
}

export const PALETTE_STATUS: Record<string, string> = {
  Critical: '#F43F5E',
  'Low Stock': '#F59E0B',
  Healthy: '#06B6D4',
}

export const PALETTE_SERIES: string[] = [
  '#6366F1',
  '#06B6D4',
  '#F59E0B',
  '#8B5CF6',
  '#F43F5E',
  '#10B981',
  '#3B82F6',
  '#EC4899',
]

export function getCategoryColor(name: string | null | undefined): string {
  if (!name) return PALETTE_SERIES[0]
  return PALETTE_CATEGORY[name] || PALETTE_SERIES[Math.abs(hashString(name)) % PALETTE_SERIES.length]
}

export function getSegmentColor(name: string | null | undefined): string {
  if (!name) return PALETTE_SERIES[0]
  return PALETTE_SEGMENT[name] || PALETTE_SERIES[Math.abs(hashString(name)) % PALETTE_SERIES.length]
}

export function getStatusColor(status: string | null | undefined): string {
  if (!status) return PALETTE_STATUS.Healthy
  return PALETTE_STATUS[status] || PALETTE_STATUS.Healthy
}

function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return hash
}
