
import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string
  icon: LucideIcon
  description?: string
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  description,
}: MetricCardProps) {
  return (
    <article className="flex min-w-0 flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-xs font-medium leading-5 text-slate-500 sm:text-sm">
          {title}
        </p>

        <div className="shrink-0 rounded-lg bg-indigo-50 p-2 sm:p-2.5">
          <Icon className="h-4 w-4 text-indigo-600 sm:h-5 sm:w-5" />
        </div>
      </div>

      <div className="mt-4 min-w-0">
        <p className="wrap-break-word text-lg font-bold leading-tight tracking-tight text-slate-900 sm:text-xl lg:text-2xl">
          {value}
        </p>

        {description && (
          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        )}
      </div>
    </article>
  )
}
