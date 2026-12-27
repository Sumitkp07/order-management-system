
import { api } from '../../../lib/api'
import type {
    ProductFilters,
    ProductPayload,
    ProductResponse,
    PaginatedProductsResponse,
} from '../types/products'

export async function getProducts(
    filters: ProductFilters,
): Promise<PaginatedProductsResponse> {
    const response = await api.get<PaginatedProductsResponse>(
        '/products',
        {
            params: {
                search: filters.search || undefined,
                is_active:
                    filters.is_active === 'all'
                        ? undefined
                        : filters.is_active === 'true'
                            ? '1'
                            : '0',
                in_stock:
                    filters.in_stock === 'all'
                        ? undefined
                        : filters.in_stock === 'true'
                            ? '1'
                            : '0',
                page: filters.page,
                per_page: filters.per_page,
            },
        },
    )

    return response.data
}

export async function getProduct(
    id: number,
): Promise<ProductResponse> {
    const response = await api.get<ProductResponse>(
        `/products/${id}`,
    )

    return response.data
}

export async function createProduct(
    payload: ProductPayload,
): Promise<ProductResponse> {
    const response = await api.post<ProductResponse>(
        '/products',
        payload,
    )

    return response.data
}

export async function updateProduct(
    id: number,
    payload: Partial<ProductPayload>,
): Promise<ProductResponse> {
    const response = await api.put<ProductResponse>(
        `/products/${id}`,
        payload,
    )

    return response.data
}

export async function deleteProduct(id: number): Promise<void> {
    await api.delete(`/products/${id}`)
}
