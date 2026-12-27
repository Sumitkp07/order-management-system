import { api } from '../../../lib/api'
import type {
  OrderFilters,
  OrderDetailResponse,
  OrderDetail,
  PaginatedOrdersResponse,
} from '../types/orders'

export type CreateOrderPayload = {
  customer_id: number
  assigned_to?: number | null
  order_date: string
  priority: 'low' | 'normal' | 'high'
  notes?: string
  discount_amount: number
  tax_rate: number
  items: {
    product_id: number
    quantity: number
  }[]
}

export type OrderStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready'
  | 'completed'
  | 'cancelled'

type CreateOrderResponse = {
  data: {
    id: number
    order_number: string
  }
}

export type ChangeOrderStatusPayload = {
  status: OrderStatus
  remarks?: string
}

export async function getOrders(
  filters: OrderFilters,
): Promise<PaginatedOrdersResponse> {
  const {
    search,
    status,
    priority,
    customer_id,
    assigned_to,
    date_from,
    date_to,
    sort_by,
    sort_direction,
    page,
    per_page,
  } = filters

  const response = await api.get<PaginatedOrdersResponse>('/orders', {
    params: {
      search: search || undefined,
      status: status || undefined,
      priority: priority || undefined,
      customer_id: customer_id || undefined,
      assigned_to: assigned_to || undefined,
      date_from: date_from || undefined,
      date_to: date_to || undefined,
      sort_by,
      sort_direction,
      page,
      per_page,
    },
  })

  return response.data
}

export async function getOrder(id: number): Promise<OrderDetail> {
  const response = await api.get<OrderDetailResponse>(`/orders/${id}`)

  return response.data.data
}

export async function createOrder(
  payload: CreateOrderPayload,
): Promise<CreateOrderResponse['data']> {
  const response = await api.post<CreateOrderResponse>('/orders', payload)

  return response.data.data
}

export async function changeOrderStatus(
  id: number,
  payload: ChangeOrderStatusPayload,
) {
  const response = await api.patch(`/orders/${id}/status`, payload)
  return response.data
}

export async function updateOrder(
  id: number,
  payload: CreateOrderPayload,
): Promise<OrderDetail> {
  const response = await api.put<OrderDetailResponse>(
    `/orders/${id}`,
    payload,
  )

  return response.data.data
}