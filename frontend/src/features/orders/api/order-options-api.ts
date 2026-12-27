import { api } from '../../../lib/api'

export type CustomerOption = {
  id: number
  name: string
  email: string
  is_active: boolean
}

export type ProductOption = {
  id: number
  name: string
  sku: string
  price: string | number
  stock_quantity: number
  is_active: boolean
}

export type EmployeeOption = {
  id: number
  name: string
  role: string | null
}

type PaginatedResponse<T> = {
  success: boolean
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

type EmployeesResponse = {
  success: boolean
  data: EmployeeOption[]
}

async function getAllPages<T>(
  endpoint: string,
  params: Record<string, string | number | boolean>,
): Promise<T[]> {
  const firstResponse = await api.get<PaginatedResponse<T>>(endpoint, {
    params: { ...params, page: 1, per_page: 100 },
  })

  const { data, meta } = firstResponse.data
  const records = [...data]

  for (let page = 2; page <= meta.last_page; page++) {
    const response = await api.get<PaginatedResponse<T>>(endpoint, {
      params: { ...params, page, per_page: 100 },
    })

    records.push(...response.data.data)
  }

  return records
}

export async function getCustomerOptions(): Promise<CustomerOption[]> {
  return getAllPages<CustomerOption>('/customers', {
    is_active: '1',
  })
}

export async function getProductOptions(): Promise<ProductOption[]> {
  return getAllPages<ProductOption>('/products', {
    is_active: '1',
  })
}

export async function getEmployeeOptions(): Promise<EmployeeOption[]> {
  const response = await api.get<EmployeesResponse>('/employees')
  return response.data.data
}