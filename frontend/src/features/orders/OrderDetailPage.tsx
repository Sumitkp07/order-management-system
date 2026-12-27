import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Package,
  UserRound,
} from 'lucide-react'
import { useOrder } from './hooks/useOrder'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeOrderStatus } from './api/orders-api'
import type { OrderStatus } from './api/orders-api'

const allowedStatusTransitions: Record<OrderStatus, OrderStatus[]> = {
  draft: ['pending', 'cancelled'],
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['ready', 'cancelled'],
  ready: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

function formatCurrency(value: string | number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function formatDate(value: string) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateTime(value: string) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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

function InfoItem({
  label,
  value,
}: {
  label: string
  value: string | number | null | undefined
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 wrap-break-word text-sm font-medium text-gray-900">
        {value || '—'}
      </p>
    </div>
  )
}

export default function OrderDetailPage() {
  const [nextStatus, setNextStatus] = useState('')
  const [remarks, setRemarks] = useState('')
  const [statusError, setStatusError] = useState('')
  const { id: orderId } = useParams<{ id: string }>()

  const id = Number(orderId)
  const isValidId = Number.isInteger(id) && id > 0

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useOrder(id)

  const queryClient = useQueryClient()



  const changeStatusMutation = useMutation({
    mutationFn: () =>
      changeOrderStatus(id, {
        status: nextStatus as OrderStatus,
        remarks: remarks.trim() || undefined,
      }),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['orders', 'detail', id],
        }),
        queryClient.invalidateQueries({
          queryKey: ['orders'],
        }),
      ])

      setNextStatus('')
      setRemarks('')
      setStatusError('')
    },

    onError: (error: unknown) => {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to update order status.'

      setStatusError(message)
    },
  })

  const availableStatuses = order ? allowedStatusTransitions[order.status as OrderStatus] : []

  if (!isValidId) {
    return (
      <div className="p-6">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
        >
          <ArrowLeft size={16} />
          Back to Orders
        </Link>

        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="font-semibold text-gray-900">
            Invalid Order ID
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Please provide a valid order ID.
          </p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-5 p-4 sm:p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <div className="h-40 animate-pulse rounded-xl bg-gray-100" />
        <div className="h-56 animate-pulse rounded-xl bg-gray-100" />
        <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
      </div>
    )
  }

  if (isError || !order) {
    return (
      <div className="p-4 sm:p-6">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
        >
          <ArrowLeft size={16} />
          Back to Orders
        </Link>

        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="font-semibold text-red-600">
            Unable to load order
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error instanceof Error
              ? error.message
              : 'Order not found or you do not have permission to view it.'}
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  const customer = order.customer

  const customerAddress = [
    customer?.address,
    customer?.city,
    customer?.state,
    customer?.postal_code,
    customer?.country,
  ]
    .filter(Boolean)
    .join(', ')

  const statusHistories = [...(order.status_histories ?? [])].sort(
    (a, b) =>
      new Date(a.created_at).getTime() -
      new Date(b.created_at).getTime(),
  )

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Page Header */}
      <div>
        <Link
          to="/orders"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
        >
          <ArrowLeft size={16} />
          Back to Orders
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Order Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {order.order_number}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusClass(order.status)}`}
          >
            {order.status}
          </span>
        </div>
      </div>

      {/* Order Summary */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Package size={19} className="text-blue-600" />
          <h2 className="font-semibold text-gray-900">
            Order Summary
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <InfoItem
            label="Order Number"
            value={order.order_number}
          />

          <InfoItem
            label="Customer"
            value={customer?.name}
          />

          <InfoItem
            label="Order Date"
            value={formatDate(order.order_date)}
          />

          <InfoItem
            label="Assigned Employee"
            value={order.assigned_user?.name ?? 'Unassigned'}
          />

          <InfoItem
            label="Status"
            value={order.status}
          />

          <InfoItem
            label="Priority"
            value={order.priority}
          />

          <InfoItem
            label="Created By"
            value={order.creator?.name}
          />

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Total
            </p>
            <p className="mt-1 text-lg font-semibold text-gray-900">
              {formatCurrency(order.total)}
            </p>
          </div>
        </div>
      </section>

      {/* Change Order Status */}
      {availableStatuses.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Change Order Status
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Current status: {order.status}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="next-status"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                New Status
              </label>

              <select
                id="next-status"
                value={nextStatus}
                onChange={(event) => setNextStatus(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select status</option>

                {availableStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="status-remarks"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Remarks (Optional)
              </label>

              <input
                id="status-remarks"
                type="text"
                maxLength={1000}
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                placeholder="Enter status change remarks"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {statusError && (
            <p className="mt-3 text-sm text-red-600">{statusError}</p>
          )}

          <button
            type="button"
            disabled={!nextStatus || changeStatusMutation.isPending}
            onClick={() => {
              if (!nextStatus) return

              const confirmed = window.confirm(
                `Are you sure you want to change status to ${nextStatus}?`,
              )

              if (confirmed) {
                changeStatusMutation.mutate()
              }
            }}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {changeStatusMutation.isPending ? 'Updating...' : 'Update Status'}
          </button>
        </section>
      )}

      {/* Customer Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <UserRound size={19} className="text-blue-600" />
          <h2 className="font-semibold text-gray-900">
            Customer Information
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem label="Name" value={customer?.name} />
          <InfoItem label="Email" value={customer?.email} />
          <InfoItem label="Phone" value={customer?.phone} />
          <InfoItem
            label="Company"
            value={customer?.company_name}
          />
          <div className="sm:col-span-2">
            <InfoItem
              label="Address"
              value={customerAddress}
            />
          </div>
        </div>
      </section>

      {/* Order Items */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-900">
            Order Items
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Products included in this order.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-212.5 text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-5 py-4 font-medium">SKU</th>
                <th className="px-5 py-4 font-medium">Quantity</th>
                <th className="px-5 py-4 font-medium">Unit Price</th>
                <th className="px-5 py-4 font-medium">Discount</th>
                <th className="px-5 py-4 font-medium">Tax</th>
                <th className="px-5 py-4 text-right font-medium">Total</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4 font-medium text-gray-900">
                    {item.product_name}
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {item.product_sku}
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {item.quantity}
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {formatCurrency(item.unit_price)}
                  </td>
                  <td className="px-5 py-4 text-gray-500">
                    Not tracked per item
                  </td>
                  <td className="px-5 py-4 text-gray-500">
                    Not tracked per item
                  </td>
                  <td className="px-5 py-4 text-right font-medium text-gray-900">
                    {formatCurrency(item.line_total)}
                  </td>
                </tr>
              ))}

              {order.items.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No items found for this order.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 bg-gray-50 p-5">
          <div className="ml-auto max-w-sm space-y-3">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>

            <div className="flex justify-between text-sm text-gray-600">
              <span>Order Discount</span>
              <span>
                -{formatCurrency(order.discount_amount)}
              </span>
            </div>

            <div className="flex justify-between text-sm text-gray-600">
              <span>Tax ({Number(order.tax_rate)}%)</span>
              <span>{formatCurrency(order.tax_amount)}</span>
            </div>

            <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-semibold text-gray-900">
              <span>Grand Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        <p className="px-5 pb-4 text-xs text-gray-500">
          Discount and tax are currently available at order level only.
          Item-level discount and tax are not exposed by the current API.
        </p>
      </section>

      {/* Order Timeline */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          <Clock size={19} className="text-blue-600" />
          <h2 className="font-semibold text-gray-900">
            Order Timeline
          </h2>
        </div>

        {statusHistories.length === 0 ? (
          <p className="text-sm text-gray-500">
            No status history available for this order.
          </p>
        ) : (
          <div className="space-y-6">
            {statusHistories.map((history, index) => {
              const isCreation = history.previous_status === null

              const title = isCreation
                ? 'Order Created'
                : history.new_status.charAt(0).toUpperCase() +
                history.new_status.slice(1)

              return (
                <div key={history.id} className="relative flex gap-4">
                  {index !== statusHistories.length - 1 && (
                    <div className="absolute left-2.75 top-7 h-full w-px bg-gray-200" />
                  )}

                  <div className="relative z-10 mt-1 h-6 w-6 shrink-0 rounded-full border-2 border-blue-500 bg-white" />

                  <div className="min-w-0 flex-1 pb-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">
                          {title}
                        </h3>
                        {!isCreation && (
                          <span
                            className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusClass(history.new_status)}`}
                          >
                            {history.new_status}
                          </span>
                        )}
                      </div>

                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <CalendarDays size={13} />
                        {formatDateTime(history.created_at)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-gray-500">
                      By: {history.changed_by?.name ?? 'System'}
                    </p>

                    {history.remarks && (
                      <p className="mt-2 text-sm text-gray-600">
                        {history.remarks}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
