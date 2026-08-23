import { useQuery } from '@tanstack/react-query'
import {
  fetchForecastSales,
  fetchForecastDemand,
  fetchForecastProductsList,
  SalesForecastResponse,
  DemandForecastResponse,
} from '../api/client'

export function useSalesForecast(days: number = 30) {
  return useQuery<SalesForecastResponse>({
    queryKey: ['sales-forecast', days],
    queryFn: () => fetchForecastSales(days),
    staleTime: 60_000,
    retry: 1,
  })
}

export function useProductsList() {
  return useQuery<string[]>({
    queryKey: ['forecast-products-list'],
    queryFn: fetchForecastProductsList,
    staleTime: 60_000,
  })
}

export function useDemandForecast(product: string | null, days: number = 30) {
  return useQuery<DemandForecastResponse>({
    queryKey: ['demand-forecast', product, days],
    queryFn: () => fetchForecastDemand(product!, days),
    enabled: Boolean(product),
    staleTime: 60_000,
    retry: 1,
  })
}
