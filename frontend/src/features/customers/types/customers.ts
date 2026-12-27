export type Customer = {
    id: number
    name: string
    email: string | null
    phone: string | null
    company_name: string | null
    address: string | null
    city: string | null
    state: string | null
    postal_code: string | null
    country: string | null
    is_active: boolean
    created_at: string
    updated_at: string
}

export type CustomerFilters = {
    search: string
    is_active: 'all' | 'true' | 'false'
    page: number
    per_page: number
}

export type PaginatedCustomersResponse = {
    success: boolean
    message: string
    data: Customer[]
    meta: {
        current_page: number
        last_page: number
        per_page: number
        total: number
    }
}

export type CustomerResponse = {
    success: boolean
    message: string
    data: Customer
}

export type CustomerStatistics = {
    total: number
    active: number
    inactive: number
}

export type CustomerStatisticsResponse = {
    success: boolean
    message: string
    data: CustomerStatistics
}

export type CustomerPayload = {
    name: string
    email: string | null
    phone: string | null
    company_name: string | null
    address: string | null
    city: string | null
    state: string | null
    postal_code: string | null
    country: string | null
    is_active: boolean
}

export type CustomerRecentOrder = {
    id: number
    order_number: string
    order_date: string | null
    status: string
    priority: string
    total: string | number
    assigned_user: {
        id: number
        name: string
    } | null
}

export type CustomerDetail = Customer & {
    statistics: {
        total_orders: number
        pending_orders: number
        completed_orders: number
        cancelled_orders: number
        total_order_value: string
    }
    recent_orders: CustomerRecentOrder[]
}

export type CustomerDetailResponse = {
    success: boolean
    message: string
    data: CustomerDetail
}