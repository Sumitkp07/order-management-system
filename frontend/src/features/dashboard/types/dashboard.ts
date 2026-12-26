export type RevenuePeriod = 'daily' | 'weekly' | 'monthly'

export type OrderStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready'
  | 'completed'
  | 'cancelled'

export interface DashboardMetrics {
  total_orders: number
  pending_orders: number
  confirmed_orders: number
  processing_orders: number
  completed_orders: number
  cancelled_orders: number
  total_revenue: string
  average_order_value: string
  total_customers: number
  total_products: number
}

export interface OrderStatusDistribution {
  status: OrderStatus
  count: number
}

export interface RevenueTrendItem {
  period: string
  label: string
  revenue: string
}

export interface DashboardData {
  metrics: DashboardMetrics
  order_status_distribution: OrderStatusDistribution[]
  revenue_trend: RevenueTrendItem[]
}

export interface DashboardApiResponse {
  data: DashboardData
}