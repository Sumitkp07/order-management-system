import { useQuery } from '@tanstack/react-query'
import { getOrder } from '../api/orders-api'

export function useOrder(id: number) {
  return useQuery({
    queryKey: ['orders', 'detail', id],
    queryFn: () => getOrder(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}