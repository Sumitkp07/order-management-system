
import { Link, useParams } from 'react-router-dom'
import {
    ArrowLeft,
    Building2,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Mail,
    MapPin,
    Package,
    Phone,
    ShoppingBag,
    XCircle,
} from 'lucide-react'
import { useCustomerDetail } from './hooks/useCustomerDetail'

function formatCurrency(value: string | number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(Number(value))
}

function formatDate(value: string | null) {
    if (!value) return '—'

    return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function statusClass(status: string) {
    const classes: Record<string, string> = {
        draft: 'bg-slate-100 text-slate-700',
        pending: 'bg-amber-50 text-amber-700',
        confirmed: 'bg-blue-50 text-blue-700',
        processing: 'bg-indigo-50 text-indigo-700',
        ready: 'bg-purple-50 text-purple-700',
        completed: 'bg-emerald-50 text-emerald-700',
        cancelled: 'bg-red-50 text-red-700',
    }

    return classes[status] ?? 'bg-slate-100 text-slate-700'
}

export default function CustomerDetailPage() {
    const { id } = useParams<{ id: string }>()
    const customerId = Number(id)

    const {
        data: response,
        isLoading,
        isError,
        error,
        refetch,
    } = useCustomerDetail(customerId)

    if (!Number.isInteger(customerId) || customerId <= 0) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
                Invalid customer ID.
                <Link to="/customers" className="ml-2 underline">
                    Back to customers
                </Link>
            </div>
        )
    }

    if (isLoading) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                Loading customer details...
            </div>
        )
    }

    if (isError || !response?.data) {
        return (
            <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
                <p className="font-semibold text-red-600">
                    Unable to load customer details.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                    {error instanceof Error ? error.message : 'Something went wrong.'}
                </p>
                <button
                    type="button"
                    onClick={() => void refetch()}
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                >
                    Try Again
                </button>
                <div>
                    <Link to="/customers" className="mt-4 inline-block text-sm text-blue-600">
                        Back to customers
                    </Link>
                </div>
            </div>
        )
    }

    const customer = response.data
    const stats = customer.statistics

    const cards = [
        {
            label: 'Total Orders',
            value: stats.total_orders,
            icon: ShoppingBag,
            color: 'text-blue-600',
        },
        {
            label: 'Pending Orders',
            value: stats.pending_orders,
            icon: Clock3,
            color: 'text-amber-600',
        },
        {
            label: 'Completed Orders',
            value: stats.completed_orders,
            icon: CheckCircle2,
            color: 'text-emerald-600',
        },
        {
            label: 'Cancelled Orders',
            value: stats.cancelled_orders,
            icon: XCircle,
            color: 'text-red-600',
        },
    ]

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <Link
                        to="/customers"
                        className="mb-3 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
                    >
                        <ArrowLeft size={16} />
                        Back to customers
                    </Link>

                    <h1 className="text-2xl font-bold text-slate-900">
                        Customer Details
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Customer profile, order statistics and recent orders.
                    </p>
                </div>

                <Link
                    to={`/customers/${customer.id}/edit`}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                    Edit Customer
                </Link>
            </div>

            {/* Customer Information */}
            <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            {customer.name}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Customer ID: #{customer.id}
                        </p>
                    </div>

                    <span className={`h-fit w-fit rounded-full px-3 py-1 text-xs font-medium ${
                        customer.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                    }`}>
                        {customer.is_active ? 'Active' : 'Inactive'}
                    </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="flex items-start gap-3">
                        <Mail size={18} className="mt-0.5 text-slate-400" />
                        <div>
                            <p className="text-xs text-slate-400">Email</p>
                            <p className="mt-1 text-sm text-slate-700">
                                {customer.email || '—'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <Phone size={18} className="mt-0.5 text-slate-400" />
                        <div>
                            <p className="text-xs text-slate-400">Phone</p>
                            <p className="mt-1 text-sm text-slate-700">
                                {customer.phone || '—'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <Building2 size={18} className="mt-0.5 text-slate-400" />
                        <div>
                            <p className="text-xs text-slate-400">Company</p>
                            <p className="mt-1 text-sm text-slate-700">
                                {customer.company_name || '—'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 sm:col-span-2 lg:col-span-3">
                        <MapPin size={18} className="mt-0.5 text-slate-400" />
                        <div>
                            <p className="text-xs text-slate-400">Address</p>
                            <p className="mt-1 text-sm text-slate-700">
                                {[
                                    customer.address,
                                    customer.city,
                                    customer.state,
                                    customer.postal_code,
                                    customer.country,
                                ].filter(Boolean).join(', ') || '—'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <CalendarDays size={18} className="mt-0.5 text-slate-400" />
                        <div>
                            <p className="text-xs text-slate-400">Customer Since</p>
                            <p className="mt-1 text-sm text-slate-700">
                                {formatDate(customer.created_at?.slice(0, 10) ?? null)}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Order Statistics */}
            <section>
                <h2 className="mb-3 font-semibold text-slate-900">
                    Order Statistics
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map((card) => {
                        const Icon = card.icon

                        return (
                            <div
                                key={card.label}
                                className="rounded-xl border border-slate-200 bg-white p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-slate-500">
                                        {card.label}
                                    </p>
                                    <Icon size={20} className={card.color} />
                                </div>
                                <p className="mt-3 text-2xl font-bold text-slate-900">
                                    {card.value}
                                </p>
                            </div>
                        )
                    })}
                </div>
            </section>

            {/* Total Order Value */}
            <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-3">
                    <Package size={22} className="text-blue-600" />
                    <div>
                        <p className="text-sm text-slate-500">
                            Total Order Value
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-900">
                            {formatCurrency(stats.total_order_value)}
                        </p>
                    </div>
                </div>
            </section>

            {/* Recent Orders */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-100 px-5 py-4">
                    <h2 className="font-semibold text-slate-900">
                        Recent Orders
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        Latest 5 orders for this customer
                    </p>
                </div>

                {customer.recent_orders.length === 0 ? (
                    <div className="p-10 text-center">
                        <ShoppingBag size={30} className="mx-auto text-slate-300" />
                        <p className="mt-3 text-sm text-slate-500">
                            This customer has no orders yet.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-175 text-left">
                            <thead className="bg-slate-50">
                                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    <th className="px-5 py-3">Order</th>
                                    <th className="px-5 py-3">Date</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Priority</th>
                                    <th className="px-5 py-3">Assigned To</th>
                                    <th className="px-5 py-3 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {customer.recent_orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-slate-50">
                                        <td className="px-5 py-4">
                                            <Link
                                                to={`/orders/${order.id}`}
                                                className="text-sm font-medium text-blue-600 hover:underline"
                                            >
                                                {order.order_number}
                                            </Link>
                                        </td>
                                        <td className="px-5 py-4 text-sm text-slate-600">
                                            {formatDate(order.order_date)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusClass(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-sm capitalize text-slate-600">
                                            {order.priority}
                                        </td>
                                        <td className="px-5 py-4 text-sm text-slate-600">
                                            {order.assigned_user?.name || 'Unassigned'}
                                        </td>
                                        <td className="px-5 py-4 text-right text-sm font-medium text-slate-800">
                                            {formatCurrency(order.total)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    )
}
