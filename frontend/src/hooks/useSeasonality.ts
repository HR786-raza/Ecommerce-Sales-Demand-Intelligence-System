import { useQuery } from '@tanstack/react-query'
import { fetchSeasonality, SeasonalityResponse } from '../api/client'
import { useFilterStore } from '../store/filterStore'

export function useSeasonality() {
  const filters = useFilterStore()

  return useQuery<SeasonalityResponse>({
    queryKey: [
      'seasonality',
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: fetchSeasonality,
    staleTime: 60_000,
  })
}
