import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import {
    Building2,
    ChevronLeft,
    ChevronRight,
    Mail,
    Eye,
    Phone,
    Plus,
    RefreshCw,
    Search,
    Users,
    Pencil,
    UserX,
} from 'lucide-react'
import { useCustomers } from './hooks/useCustomers'
import { useCustomerStatistics } from './hooks/useCustomerStatistics'
import { deleteCustomer } from './api/customers-api'


export default function CustomerPage() {
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState<'all' | 'true' | 'false'>('all')
    const [page, setPage] = useState(1)
    const [actionError, setActionError] = useState<string | null>(null)

    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { data, isLoading, isError, error, refetch, isFetching } = useCustomers({
        search,
        is_active: status,
        page,
        per_page: 10,
    })

    const {
        data: statistics,
        isLoading: isStatisticsLoading,
        isError: isStatisticsError,
        refetch: refetchStatistics,
    } = useCustomerStatistics()

    const customers = data?.data ?? []
    const meta = data?.meta

    function handleSearch(value: string) {
        setSearch(value)
        setPage(1)
    }

    function handleStatusChange(
        value: 'all' | 'true' | 'false',
    ) {
        setStatus(value)
        setPage(1)
    }

    const deactivateMutation = useMutation({
        mutationFn: deleteCustomer,

        onSuccess: async () => {
            setActionError(null)

            await queryClient.invalidateQueries({
                queryKey: ['customers'],
            })

            await refetchStatistics()
        },

        onError: (error) => {
            if (axios.isAxiosError(error)) {
                setActionError(
                    error.response?.data?.message ??
                    'Unable to deactivate customer.',
                )
                return
            }

            setActionError('Something went wrong. Please try again.')
        },
    })

    function handleDeactivate(id: number, name: string) {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate "${name}"?`,
        )

        if (!confirmed) return

        setActionError(null)
        deactivateMutation.mutate(id)
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Customers
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage customer information and relationships.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate('/customers/create')}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                    <Plus size={17} />
                    Add Customer
                </button>
            </div>

            {/* Customer Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Customers Found
                        </p>
                        <Users className="text-blue-600" size={20} />
                    </div>

                    <p className="mt-3 text-2xl font-bold text-slate-900">
                        {meta?.total ?? '—'}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                        Based on current filters
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Total Active Customers
                        </p>
                        <Users className="text-emerald-600" size={20} />
                    </div>

                    <p className="mt-3 text-2xl font-bold text-slate-900">
                        {isStatisticsLoading
                            ? '...'
                            : isStatisticsError
                                ? '—'
                                : (statistics?.active ?? 0)}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                        Filter by active status
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Total Inactive Customers
                        </p>
                        <Users className="text-amber-600" size={20} />
                    </div>

                    <p className="mt-3 text-2xl font-bold text-slate-900">
                        {isStatisticsLoading
                            ? '...'
                            : isStatisticsError
                                ? '—'
                                : (statistics?.inactive ?? 0)}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                        Filter by inactive status
                    </p>
                </div>
            </div>

            {actionError && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {actionError}
                </div>
            )}

            {/* Filters */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-3 md:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                handleSearch(event.target.value)
                            }
                            placeholder="Search by name, email, phone or company..."
                            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(event) =>
                            handleStatusChange(
                                event.target.value as 'all' | 'true' | 'false',
                            )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 md:w-48"
                    >
                        <option value="all">All Customers</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>

                    <button
                        type="button"
                        onClick={() => {
                            void refetch()
                            void refetchStatistics()
                        }}
                        disabled={isFetching}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={isFetching ? 'animate-spin' : ''}
                        />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Customer Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Customer Directory
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Customer records and contact information
                        </p>
                    </div>

                    <span className="text-xs text-slate-500">
                        {meta?.total ?? 0} records
                    </span>
                </div>

                {isLoading ? (
                    <div className="p-12 text-center text-sm text-slate-500">
                        Loading customers...
                    </div>
                ) : isError ? (
                    <div className="p-10 text-center">
                        <p className="font-medium text-red-600">
                            Failed to load customers.
                        </p>
                        <p className="mt-2 text-sm text-slate-500">
                            {error instanceof Error
                                ? error.message
                                : 'Something went wrong.'}
                        </p>
                        <button
                            type="button"
                            onClick={() => void refetch()}
                            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            Try Again
                        </button>
                    </div>
                ) : customers.length === 0 ? (
                    <div className="p-12 text-center">
                        <Users
                            size={32}
                            className="mx-auto text-slate-300"
                        />
                        <p className="mt-3 font-medium text-slate-700">
                            No customers found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-212.5 text-left">
                            <thead className="bg-slate-50">
                                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    <th className="px-5 py-3">Customer</th>
                                    <th className="px-5 py-3">Contact</th>
                                    <th className="px-5 py-3">Company</th>
                                    <th className="px-5 py-3">Location</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {customers.map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="transition hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-slate-900">
                                                {customer.name}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                ID: #{customer.id}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="space-y-1.5">
                                                {customer.email && (
                                                    <p className="flex items-center gap-2 text-sm text-slate-600">
                                                        <Mail
                                                            size={14}
                                                            className="text-slate-400"
                                                        />
                                                        {customer.email}
                                                    </p>
                                                )}

                                                {customer.phone && (
                                                    <p className="flex items-center gap-2 text-sm text-slate-600">
                                                        <Phone
                                                            size={14}
                                                            className="text-slate-400"
                                                        />
                                                        {customer.phone}
                                                    </p>
                                                )}

                                                {!customer.email && !customer.phone && (
                                                    <span className="text-xs text-slate-400">
                                                        No contact information
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="flex items-center gap-2 text-sm text-slate-600">
                                                <Building2
                                                    size={15}
                                                    className="text-slate-400"
                                                />
                                                {customer.company_name || '—'}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-sm text-slate-600">
                                                {[customer.city, customer.state]
                                                    .filter(Boolean)
                                                    .join(', ') || '—'}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                {customer.country || ''}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${customer.is_active
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'bg-slate-100 text-slate-600'
                                                    }`}
                                            >
                                                {customer.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/customers/${customer.id}`)}
                                                    title="View customer details"
                                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                                                >
                                                    <Eye size={15} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navigate(`/customers/${customer.id}/edit`)
                                                    }
                                                    title="Edit customer"
                                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-600"
                                                >
                                                    <Pencil size={15} />
                                                </button>

                                                {customer.is_active && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDeactivate(customer.id, customer.name)
                                                        }
                                                        disabled={deactivateMutation.isPending}
                                                        title="Deactivate customer"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        <UserX size={15} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!isLoading && !isError && meta && meta.total > 0 && (
                    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-slate-500">
                            Showing page {meta.current_page} of {meta.last_page}
                            {' '}({meta.total} customers)
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() =>
                                    setPage((current) => Math.max(1, current - 1))
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                                Previous
                            </button>

                            <button
                                type="button"
                                disabled={page >= meta.last_page}
                                onClick={() =>
                                    setPage((current) =>
                                        Math.min(meta.last_page, current + 1),
                                    )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}