import { api } from '../../../lib/api'
import type {
    CustomerFilters,
    CustomerResponse,
    CustomerPayload,
    CustomerStatisticsResponse,
    PaginatedCustomersResponse,
    CustomerDetailResponse,
} from '../types/customers'

export async function getCustomers(
    filters: CustomerFilters,
): Promise<PaginatedCustomersResponse> {
    const response = await api.get<PaginatedCustomersResponse>(
        '/customers',
        {
            params: {
                search: filters.search || undefined,
                is_active:
                    filters.is_active === 'all'
                        ? undefined
                        : filters.is_active === 'true'
                            ? '1'
                            : '0',
                page: filters.page,
                per_page: filters.per_page,
            },
        },
    )

    return response.data
}

export async function getCustomer(
    id: number,
): Promise<CustomerResponse> {
    const response = await api.get<CustomerResponse>(
        `/customers/${id}`,
    )

    return response.data
}

export async function getCustomerStatistics() {
    const response = await api.get<CustomerStatisticsResponse>(
        '/customers/statistics',
    )

    return response.data.data
}

export async function createCustomer(payload: CustomerPayload) {
    const response = await api.post<CustomerResponse>(
        '/customers',
        payload,
    )

    return response.data
}

export async function updateCustomer(
    id: number,
    payload: Partial<CustomerPayload>,
) {
    const response = await api.put<CustomerResponse>(
        `/customers/${id}`,
        payload,
    )

    return response.data
}

export async function getCustomerDetail(
    id: number,
): Promise<CustomerDetailResponse> {
    const response = await api.get<CustomerDetailResponse>(
        `/customers/${id}`,
    )

    return response.data
}

export async function deleteCustomer(id: number): Promise<void> {
    await api.delete(`/customers/${id}`)
}