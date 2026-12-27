export type OrderStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready'
  | 'completed'
  | 'cancelled'

export type OrderPriority = 'low' | 'normal' | 'high'

export type Order = {
  id: number
  order_number: string
  customer_id: number
  customer?: {
    id: number
    name: string
    email?: string
  } | null
  assigned_to: number | null
  assigned_user?: {
    id: number
    name: string
  } | null
  order_date: string
  status: OrderStatus
  priority: OrderPriority
  total: string | number
  notes?: string | null
  created_at: string
  updated_at: string
}

export type OrderFilters = {
  search: string
  status: OrderStatus | ''
  priority: OrderPriority | ''
  customer_id: string
  assigned_to: string
  date_from: string
  date_to: string
  sort_by: 'order_date' | 'total' | 'status' | 'priority' | 'customer'
  sort_direction: 'asc' | 'desc'
  page: number
  per_page: number
}

export type PaginatedOrdersResponse = {
  data: Order[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }


}

export type OrderCustomer = {
  id: number
  name: string
  email: string
  phone: string | null
  company_name: string | null
  address: string | null
  city: string | null
  state: string | null
  postal_code: string | null
  country: string | null
}

export type OrderItem = {
  id: number
  product_id: number
  product_name: string
  product_sku: string
  quantity: number
  unit_price: string
  line_total: string
}

export type OrderStatusHistory = {
  id: number
  previous_status: OrderStatus | null
  new_status: OrderStatus
  remarks: string | null
  changed_by: {
    id: number
    name: string
  } | null
  created_at: string
}

export type OrderDetail = Order & {
  customer: OrderCustomer
  creator: {
    id: number
    name: string
  } | null
  assigned_user: {
    id: number
    name: string
    email?: string
  } | null
  subtotal: string
  discount_amount: string
  tax_rate: string
  tax_amount: string
  inventory_deducted_at: string | null
  inventory_restored_at: string | null
  items: OrderItem[]
  status_histories: OrderStatusHistory[]
}

export type OrderDetailResponse = {
  data: OrderDetail
}