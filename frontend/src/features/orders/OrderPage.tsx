import { useState } from 'react'
import { Pencil, Plus, RefreshCw, Search } from 'lucide-react'
import { useOrders } from './hooks/useOrders'
import type {
  OrderFilters,
  OrderStatus,
  OrderPriority,
} from './types/orders'

import { useOrderOptions } from './hooks/useOrderOptions'
import { Link } from 'react-router-dom'

const initialFilters: OrderFilters = {
  search: '',
  status: '',
  priority: '',
  customer_id: '',
  assigned_to: '',
  date_from: '',
  date_to: '',
  sort_by: 'order_date',
  sort_direction: 'desc',
  page: 1,
  per_page: 10,
}

const statusOptions: OrderStatus[] = [
  'draft',
  'pending',
  'confirmed',
  'processing',
  'ready',
  'completed',
  'cancelled',
]

const priorityOptions: OrderPriority[] = ['low', 'normal', 'high']

function formatCurrency(value: string | number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function statusClass(status: string) {
  const classes: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-indigo-100 text-indigo-800',
    ready: 'bg-purple-100 text-purple-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  }

  return classes[status] ?? 'bg-gray-100 text-gray-700'
}

export default function OrdersPage() {
  const [filters, setFilters] = useState<OrderFilters>(initialFilters)

  const { customers, employees, isLoading: isOptionsLoading } = useOrderOptions()

  const { data, isLoading, isError, error, refetch, isFetching } = useOrders(filters)

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)

  const activeFilterCount = [
    filters.customer_id,
    filters.assigned_to,
    filters.date_from,
    filters.date_to,
  ].filter(Boolean).length


  function updateFilter<K extends keyof OrderFilters>(
    key: K,
    value: OrderFilters[K],
  ) {
    setFilters((current) => ({
      ...current,
      [key]: value,
      page: 1,
    }))
  }

  function resetFilters() {
    setFilters(initialFilters)
  }

  const orders = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Orders</h1>
          <p className="mt-1 text-sm text-gray-500">
            Search, filter and manage customer orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/orders/create"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            Create Order
          </Link>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      {/* Orders filters */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 p-4 sm:p-5">
          {/* Search and primary filters */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(240px,1fr)_180px_160px]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={filters.search}
                onChange={(event) => updateFilter('search', event.target.value)}
                placeholder="Search by order, customer, product SKU..."
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <select
              value={filters.status}
              onChange={(event) =>
                updateFilter('status', event.target.value as OrderStatus | '')
              }
              className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            >
              <option value="">All statuses</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>

            <select
              value={filters.priority}
              onChange={(event) =>
                updateFilter('priority', event.target.value as OrderPriority | '')
              }
              className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            >
              <option value="">All priorities</option>
              {priorityOptions.map((priority) => (
                <option key={priority} value={priority}>
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Secondary actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowAdvancedFilters((value) => !value)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <span>Advanced filters</span>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                  {activeFilterCount}
                </span>
              )}
              <span className="text-xs">{showAdvancedFilters ? '▲' : '▼'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="order-sort" className="text-xs text-slate-500">
                Sort:
              </label>

              <select
                id="order-sort"
                value={filters.sort_by}
                onChange={(event) =>
                  updateFilter('sort_by', event.target.value as OrderFilters['sort_by'])
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700"
              >
                <option value="customer">Customer</option>
                <option value="order_date">Order date</option>
                <option value="total">Total amount</option>
                <option value="status">Status</option>
                <option value="priority">Priority</option>
              </select>

              <select
                aria-label="Sort direction"
                value={filters.sort_direction}
                onChange={(event) =>
                  updateFilter(
                    'sort_direction',
                    event.target.value as OrderFilters['sort_direction'],
                  )
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700"
              >
                <option value="desc">Newest</option>
                <option value="asc">Oldest</option>
              </select>

              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Advanced filters */}
          {showAdvancedFilters && (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Customer */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Customer
                </label>

                <select
                  value={filters.customer_id}
                  onChange={(event) => updateFilter('customer_id', event.target.value)}
                  disabled={isOptionsLoading}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
                >
                  <option value="">All customers</option>

                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} ({customer.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Assign to */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Assigned to
                </label>

                <select
                  value={filters.assigned_to}
                  onChange={(event) => updateFilter('assigned_to', event.target.value)}
                  disabled={isOptionsLoading}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
                >
                  <option value="">All employees</option>

                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name} ({employee.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  From date
                </label>
                <input
                  type="date"
                  value={filters.date_from}
                  onChange={(event) =>
                    updateFilter('date_from', event.target.value)
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  To date
                </label>
                <input
                  type="date"
                  min={filters.date_from || undefined}
                  value={filters.date_to}
                  onChange={(event) =>
                    updateFilter('date_to', event.target.value)
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Orders table */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <div className="space-y-4 p-6">
            {[...Array(5)].map((_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded-lg bg-gray-100"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="p-10 text-center">
            <p className="font-medium text-red-600">
              Unable to load orders.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {error instanceof Error ? error.message : 'Something went wrong.'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-medium text-gray-800">No orders found</p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-225 text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Order</th>
                    <th className="px-5 py-4 font-medium">Customer</th>
                    <th className="px-5 py-4 font-medium">Order date</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Priority</th>
                    <th className="px-5 py-4 font-medium">Total</th>
                    <th className="px-5 py-4 font-medium">Assigned to</th>
                    <th className="px-5 py-4 font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium">
                        <Link
                          to={`/orders/${order.id}`}
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {order.order_number}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {order.customer?.name ?? `Customer #${order.customer_id}`}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.customer?.email ?? ''}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(order.order_date)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusClass(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 capitalize text-gray-600">
                        {order.priority}
                      </td>
                      <td className="px-5 py-4 font-medium text-gray-800">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {order.assigned_user?.name ??
                          (order.assigned_to ? `User #${order.assigned_to}` : 'Unassigned')}
                      </td>
                      <td className="px-5 py-4">
                        {['draft', 'pending'].includes(order.status) && (
                          <Link
                            to={`/orders/${order.id}/edit`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={14} />
                            Edit
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-4">
                <p className="text-sm text-gray-500">
                  Showing page {meta.current_page} of {meta.last_page}
                  {' '}({meta.total} orders)
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={meta.current_page <= 1}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        page: current.page - 1,
                      }))
                    }
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={meta.current_page >= meta.last_page}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        page: current.page + 1,
                      }))
                    }
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}