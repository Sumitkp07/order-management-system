
export type Product = {
    id: number
    name: string
    sku: string
    description: string | null
    price: string | number
    stock_quantity: number
    is_active: boolean
    created_at: string
    updated_at: string
}

export type ProductFilters = {
    search: string
    is_active: 'all' | 'true' | 'false'
    in_stock: 'all' | 'true' | 'false'
    page: number
    per_page: number
}

export type ProductPayload = {
    name: string
    sku: string
    description: string | null
    price: number
    stock_quantity: number
    is_active: boolean
}

export type ProductResponse = {
    success: boolean
    message: string
    data: Product
}

export type PaginatedProductsResponse = {
    success: boolean
    message: string
    data: Product[]
    meta: {
        current_page: number
        last_page: number
        per_page: number
        total: number
    }
}
