import { useQuery } from '@tanstack/react-query'
import { getOrders } from '../api/orders-api'
import type { OrderFilters } from '../types/orders'

export function useOrders(filters: OrderFilters) {
  return useQuery({
    queryKey: ['orders', filters],
    queryFn: () => getOrders(filters),
    placeholderData: (previousData) => previousData,
  })
}