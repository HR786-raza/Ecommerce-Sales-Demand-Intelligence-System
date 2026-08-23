import { useQuery } from '@tanstack/react-query'
import { fetchDiscountAnalysis, DiscountBandItem } from '../api/client'
import { useFilterStore } from '../store/filterStore'

export function useDiscount() {
  const filters = useFilterStore()

  return useQuery<DiscountBandItem[]>({
    queryKey: [
      'discount-analysis',
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: fetchDiscountAnalysis,
    staleTime: 60_000,
  })
}
