import { useQuery } from '@tanstack/react-query'
import { getCustomers } from '../api/customers-api'
import type { CustomerFilters } from '../types/customers'

export function useCustomers(filters: CustomerFilters) {
  return useQuery({
    queryKey: ['customers', filters],
    queryFn: () => getCustomers(filters),
    placeholderData: (previousData) => previousData,
  })
}