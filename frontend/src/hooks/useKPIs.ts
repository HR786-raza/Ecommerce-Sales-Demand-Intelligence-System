import { useQuery } from '@tanstack/react-query'
import { fetchKPIs, KPIsResponse } from '../api/client'
import { useFilterStore } from '../store/filterStore'

export function useKPIs() {
  const filters = useFilterStore()

  return useQuery<KPIsResponse>({
    queryKey: [
      'kpis',
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: fetchKPIs,
    staleTime: 30_000,
  })
}
