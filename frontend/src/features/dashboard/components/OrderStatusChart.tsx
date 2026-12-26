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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-slate-900">
            Order Status Distribution
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Breakdown of all orders
          </p>
        </div>

        <span className="text-sm font-medium text-slate-600">
          {total} Orders
        </span>
      </div>

      {total === 0 ? (
        <div className="flex min-h-48 items-center justify-center text-sm text-slate-500">
          No order data available yet.
        </div>
      ) : (
        <div className="space-y-5">
          {data.map((item) => (
            <div key={item.status}>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium capitalize text-slate-700">
                  {statusLabels[item.status] ?? item.status}
                </span>

                <span className="text-slate-500">{item.count}</span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    statusColors[item.status] ?? 'bg-slate-500'
                  }`}
                  style={{
                    width: `${(item.count / maxCount) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}