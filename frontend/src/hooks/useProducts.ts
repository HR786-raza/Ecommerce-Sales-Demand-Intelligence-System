import { useQuery } from '@tanstack/react-query'
import {
  fetchTopProducts,
  fetchBottomProducts,
  fetchProductProfitability,
  ProductItem,
} from '../api/client'
import { useFilterStore } from '../store/filterStore'

export function useTopProducts(n: number = 10, metric: string = 'Sales') {
  const filters = useFilterStore()

  return useQuery<ProductItem[]>({
    queryKey: [
      'top-products',
      n,
      metric,
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: () => fetchTopProducts(n, metric),
    staleTime: 30_000,
  })
}

export function useBottomProducts(n: number = 10, metric: string = 'Sales') {
  const filters = useFilterStore()

  return useQuery<ProductItem[]>({
    queryKey: [
      'bottom-products',
      n,
      metric,
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: () => fetchBottomProducts(n, metric),
    staleTime: 30_000,
  })
}

export function useProductProfitability() {
  const filters = useFilterStore()

  return useQuery<ProductItem[]>({
    queryKey: [
      'product-profitability',
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: fetchProductProfitability,
    staleTime: 30_000,
  })
}
