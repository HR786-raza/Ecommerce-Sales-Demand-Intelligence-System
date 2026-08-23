import { useQuery } from '@tanstack/react-query'
import {
  fetchCustomerMetrics,
  fetchTopCustomers,
  fetchCustomerSegments,
  fetchCustomerRFM,
  CustomerMetricsResponse,
  TopCustomerItem,
  CustomerSegmentItem,
  CustomerRFMItem,
} from '../api/client'
import { useFilterStore } from '../store/filterStore'

export function useCustomerMetrics() {
  const filters = useFilterStore()

  return useQuery<CustomerMetricsResponse>({
    queryKey: [
      'customer-metrics',
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: fetchCustomerMetrics,
    staleTime: 30_000,
  })
}

export function useTopCustomers(n: number = 10) {
  const filters = useFilterStore()

  return useQuery<TopCustomerItem[]>({
    queryKey: [
      'top-customers',
      n,
      filters.dateStart,
      filters.dateEnd,
      filters.regions,
      filters.categories,
      filters.subCategories,
      filters.segments,
    ],
    queryFn: () => fetchTopCustomers(n),
    staleTime: 30_000,
  })
}

export function useCustomerSegments() {
  return useQuery<CustomerSegmentItem[]>({
    queryKey: ['customer-segments'],
    queryFn: fetchCustomerSegments,
    staleTime: 60_000,
  })
}

export function useCustomerRFM() {
  return useQuery<CustomerRFMItem[]>({
    queryKey: ['customer-rfm'],
    queryFn: fetchCustomerRFM,
    staleTime: 60_000,
  })
}
