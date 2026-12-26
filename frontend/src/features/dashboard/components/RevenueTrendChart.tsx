import type { RevenueTrendItem } from '../types/dashboard'

interface RevenueTrendChartProps {
  data: RevenueTrendItem[]
}

const chartWidth = 700
const chartHeight = 240
const chartTop = 15
const chartBottom = 45
const usableHeight = chartHeight - chartTop - chartBottom

// const compactCurrency = new Intl.NumberFormat('en-IN', {
//   notation: 'compact',
//   maximumFractionDigits: 1,
// })

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function RevenueTrendChart({ data }: RevenueTrendChartProps) {
  const values = data.map((item) => Number(item.revenue))
  const maxRevenue = Math.max(...values, 1)

  const slotWidth = chartWidth / Math.max(data.length, 1)
  const barWidth = Math.min(42, slotWidth * 0.55)

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="font-semibold text-slate-900">Revenue Trend</h2>
        <p className="mt-1 text-sm text-slate-500">
          Revenue generated from completed orders
        </p>
      </div>

      {data.length === 0 || values.every((value) => value === 0) ? (
        <div className="flex min-h-56 items-center justify-center text-sm text-slate-500">
          No revenue data available for this period.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="h-auto min-w-125 w-full"
            role="img"
            aria-label="Revenue trend bar chart"
          >
            {[0, 1, 2, 3].map((line) => {
              const y =
                chartTop + (usableHeight / 3) * line

              return (
                <line
                  key={line}
                  x1="0"
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
              )
            })}

            {data.map((item, index) => {
              const revenue = Number(item.revenue)
              const barHeight =
                (revenue / maxRevenue) * usableHeight

              const x =
                index * slotWidth + (slotWidth - barWidth) / 2

              const y = chartTop + usableHeight - barHeight

              return (
                <g key={item.period}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(barHeight, 0)}
                    rx="5"
                    fill="#4f46e5"
                  >
                    <title>
                      {item.label}: {currencyFormatter.format(revenue)}
                    </title>
                  </rect>

                  <text
                    x={x + barWidth / 2}
                    y={chartHeight - 15}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#64748b"
                  >
                    {item.label}
                  </text>
                </g>
              )
            })}
          </svg>

          <p className="mt-2 text-xs text-slate-500">
            Values shown in INR. Hover over a bar to see its revenue.
          </p>
        </div>
      )}
    </div>
  )
}