import { useQuery } from '@tanstack/react-query'
import { fetchFilterOptions, FilterOptionsResponse } from '../api/client'

export function useFilters() {
  return useQuery<FilterOptionsResponse>({
    queryKey: ['filter-options'],
    queryFn: fetchFilterOptions,
    staleTime: 5 * 60_000, // Filter options are stable
  })
}
