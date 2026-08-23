import { useQuery } from '@tanstack/react-query'
import {
  fetchSalesTrend,
  fetchSalesByCategory,
  fetchSalesBySubCategory,
  fetchSalesBySegment,
  SalesTrendResponse,
  CategorySalesItem,
  SubCategorySalesItem,
  SegmentSalesItem,
} from '../api/client'
import { useFilterStore } from '../store/filterStore'

export function useSalesTrend(period: string = 'monthly') {
  const filters = useFilterStore()

  return useQuery<SalesTrendResponse>({
    queryKey: [
      'sales-trend',
      period,
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: () => fetchSalesTrend(period),
    staleTime: 30_000,
  })
}

export function useSalesByCategory() {
  const filters = useFilterStore()

  return useQuery<CategorySalesItem[]>({
    queryKey: [
      'sales-by-category',
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: fetchSalesByCategory,
    staleTime: 30_000,
  })
}

export function useSalesBySubCategory() {
  const filters = useFilterStore()

  return useQuery<SubCategorySalesItem[]>({
    queryKey: [
      'sales-by-subcategory',
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: fetchSalesBySubCategory,
    staleTime: 30_000,
  })
}

export function useSalesBySegment() {
  const filters = useFilterStore()

  return useQuery<SegmentSalesItem[]>({
    queryKey: [
      'sales-by-segment',
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: fetchSalesBySegment,
    staleTime: 30_000,
  })
}
