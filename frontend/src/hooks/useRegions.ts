import { useQuery } from '@tanstack/react-query'
import {
  fetchRegionSummary,
  fetchStateData,
  RegionSummaryItem,
  StateSummaryItem,
} from '../api/client'
import { useFilterStore } from '../store/filterStore'

export function useRegions() {
  const filters = useFilterStore()

  return useQuery<RegionSummaryItem[]>({
    queryKey: [
      'regions-summary',
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: fetchRegionSummary,
    staleTime: 30_000,
  })
}

export function useStateData(selectedRegion?: string) {
  const filters = useFilterStore()

  return useQuery<StateSummaryItem[]>({
    queryKey: [
      'state-data',
      selectedRegion,
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: () => fetchStateData(selectedRegion),
    staleTime: 30_000,
  })
}
