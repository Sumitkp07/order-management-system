
import type { OrderStatusDistribution } from '../types/dashboard'

interface OrderStatusChartProps {
  data: OrderStatusDistribution[]
}

const statusLabels: Record<string, string> = {
  draft: 'Draft',
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const statusColors: Record<string, string> = {
  draft: 'bg-slate-400',
  pending: 'bg-amber-500',
  confirmed: 'bg-blue-500',
  processing: 'bg-indigo-500',
  ready: 'bg-violet-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-red-500',
}

export function OrderStatusChart({ data }: OrderStatusChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0)
  const maxCount = Math.max(...data.map((item) => item.count), 1)

  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">
            Order Status Distribution
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Breakdown of all orders
          </p>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {total.toLocaleString('en-IN')} Orders
        </span>
      </div>

      {total === 0 ? (
        <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
          No order data available yet.
        </div>
      ) : (
        <div className="space-y-5">
          {data.map((item) => {
            const percentage = total > 0
              ? (item.count / total) * 100
              : 0

            return (
              <div key={item.status}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-slate-700">
                    {statusLabels[item.status] ?? item.status}
                  </span>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs text-slate-400">
                      {percentage.toFixed(1)}%
                    </span>
                    <span className="min-w-7 text-right font-medium tabular-nums text-slate-600">
                      {item.count.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div
                  className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label={`${statusLabels[item.status] ?? item.status} orders`}
                  aria-valuenow={item.count}
                  aria-valuemin={0}
                  aria-valuemax={total}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${statusColors[item.status] ?? 'bg-slate-500'
                      }`}
                    style={{
                      width: `${(item.count / maxCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </article>
  )
}
