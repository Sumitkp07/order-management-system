import { useQuery } from '@tanstack/react-query'
import { getCustomerStatistics } from '../api/customers-api'

export function useCustomerStatistics() {
  return useQuery({
    queryKey: ['customers', 'statistics'],
    queryFn: getCustomerStatistics,
    staleTime: 60 * 1000,
  })
}