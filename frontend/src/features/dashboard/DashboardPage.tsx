
import { useState } from 'react'
import {
    Activity,
    CheckCircle2,
    Clock3,
    IndianRupee,
    Package,
    ShoppingCart,
    TrendingUp,
    Users,
    XCircle,
    Boxes,
    RefreshCw,
} from 'lucide-react'

import { useDashboard } from './hooks/useDashboard'
import type { RevenuePeriod } from './types/dashboard'

import { MetricCard } from './components/MetricCard'
import { OrderStatusChart } from './components/OrderStatusChart'
import { RevenueTrendChart } from './components/RevenueTrendChart'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
})

const periodOptions: { label: string; value: RevenuePeriod }[] = [
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' },
]

export default function DashboardPage() {
    const [period, setPeriod] = useState<RevenuePeriod>('daily')

    const {
        data,
        isLoading,
        isError,
        refetch,
        isFetching,
    } = useDashboard(period)

    const pageContainer = 'mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8'

    if (isLoading) {
        return (
            <div className={pageContainer}>
                <div className="mb-8 space-y-2">
                    <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
                    <div className="h-4 w-64 max-w-full animate-pulse rounded bg-slate-200" />
                </div>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                    {Array.from({ length: 10 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white"
                        />
                    ))}
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
                    <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white" />
                    <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white" />
                </div>
            </div>
        )
    }

    if (isError || !data) {
        return (
            <div className={pageContainer}>
                <div className="rounded-xl border border-red-200 bg-white p-8 text-center shadow-sm">
                    <p className="font-semibold text-slate-900">
                        Unable to load dashboard
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                        Something went wrong while fetching dashboard data.
                        Please try again.
                    </p>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Retry
                    </button>
                </div>
            </div>
        )
    }

    const { metrics } = data

    const metricCards = [
        {
            title: 'Total Orders',
            value: metrics.total_orders.toLocaleString('en-IN'),
            icon: ShoppingCart,
        },
        {
            title: 'Pending Orders',
            value: metrics.pending_orders.toLocaleString('en-IN'),
            icon: Clock3,
        },
        {
            title: 'Confirmed Orders',
            value: metrics.confirmed_orders.toLocaleString('en-IN'),
            icon: CheckCircle2,
        },
        {
            title: 'Processing Orders',
            value: metrics.processing_orders.toLocaleString('en-IN'),
            icon: Activity,
        },
        {
            title: 'Completed Orders',
            value: metrics.completed_orders.toLocaleString('en-IN'),
            icon: Package,
        },
        {
            title: 'Cancelled Orders',
            value: metrics.cancelled_orders.toLocaleString('en-IN'),
            icon: XCircle,
        },
        {
            title: 'Total Revenue',
            value: currencyFormatter.format(Number(metrics.total_revenue)),
            icon: IndianRupee,
        },
        {
            title: 'Average Order Value',
            value: currencyFormatter.format(
                Number(metrics.average_order_value),
            ),
            icon: TrendingUp,
        },
        {
            title: 'Total Customers',
            value: metrics.total_customers.toLocaleString('en-IN'),
            icon: Users,
        },
        {
            title: 'Total Products',
            value: metrics.total_products.toLocaleString('en-IN'),
            icon: Boxes,
        },
    ]

    return (
        <main className={pageContainer}>
            {/* Page Header */}
            <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Dashboard
                    </h1>

                    <p className="mt-1.5 text-sm text-slate-500">
                        Overview of your order management system.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                    />
                    Refresh
                </button>
            </header>

            {/* Business Overview */}
            <section className="mb-8">
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Business Overview
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Key metrics and performance at a glance.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                    {metricCards.map((metric) => (
                        <MetricCard
                            key={metric.title}
                            title={metric.title}
                            value={metric.value}
                            icon={metric.icon}
                        />
                    ))}
                </div>
            </section>

            {/* Analytics */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Analytics
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Monitor order distribution and revenue performance.
                    </p>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
                    <OrderStatusChart
                        data={data.order_status_distribution}
                    />

                    <div className="min-w-0 space-y-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="font-semibold text-slate-900">
                                    Revenue Analytics
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    Track revenue across different periods.
                                </p>
                            </div>

                            <select
                                value={period}
                                onChange={(event) =>
                                    setPeriod(event.target.value as RevenuePeriod)
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-36"
                                aria-label="Revenue trend period"
                            >
                                {periodOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <RevenueTrendChart data={data.revenue_trend} />
                    </div>
                </div>
            </section>
        </main>
    )
}
