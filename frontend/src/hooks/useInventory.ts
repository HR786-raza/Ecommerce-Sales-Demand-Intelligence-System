import { useQuery } from '@tanstack/react-query'
import { fetchInventorySummary, fetchInventoryTable, InventoryResponse } from '../api/client'

export function useInventorySummary() {
  return useQuery<InventoryResponse['summary']>({
    queryKey: ['inventory-summary'],
    queryFn: fetchInventorySummary,
    staleTime: 30_000,
    retry: 1,
  })
}

export function useInventoryTable(leadTime: number = 7) {
  return useQuery<InventoryResponse>({
    queryKey: ['inventory-table', leadTime],
    queryFn: () => fetchInventoryTable(leadTime),
    staleTime: 30_000,
    retry: 1,
  })
}
