
import { useQuery } from '@tanstack/react-query'
import { getCustomerDetail } from '../api/customers-api'

export function useCustomerDetail(id: number) {
    return useQuery({
        queryKey: ['customers', 'detail', id],
        queryFn: () => getCustomerDetail(id),
        enabled: Number.isInteger(id) && id > 0,
        staleTime: 2 * 60 * 1000,
    })
}
