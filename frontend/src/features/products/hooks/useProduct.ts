import { useQuery } from '@tanstack/react-query'
import { getProduct } from '../api/products-api'

export function useProduct(id: number) {
    return useQuery({
        queryKey: ['products', 'detail', id],
        queryFn: () => getProduct(id),
        enabled: Number.isInteger(id) && id > 0,
        staleTime: 2 * 60 * 1000,
    })
}
