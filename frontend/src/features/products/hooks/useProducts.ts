import { useQuery } from '@tanstack/react-query'
import { getProducts } from '../api/products-api'
import type { ProductFilters } from '../types/products'

export function useProducts(filters: ProductFilters) {
    return useQuery({
        queryKey: ['products', filters],
        queryFn: () => getProducts(filters),
        placeholderData: (previousData) => previousData,
    })
}
