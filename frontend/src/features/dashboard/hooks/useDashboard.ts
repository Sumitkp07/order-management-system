import { useQuery } from '@tanstack/react-query'
import { getDashboard } from '../api/dashboard-api'
import type { RevenuePeriod } from '../types/dashboard'

export function useDashboard(period: RevenuePeriod) {
  return useQuery({
    queryKey: ['dashboard', period],
    queryFn: () => getDashboard(period),
  })
}