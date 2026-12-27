
import { useState } from 'react'
import { useProducts } from './hooks/useProducts'
import type { ProductFilters } from './types/products'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteProduct } from './api/products-api'
import {
    Search,
    Package,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Plus,
    Pencil,
    Power,
} from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ProductPage() {
    const [filters, setFilters] = useState<ProductFilters>({
        search: '',
        is_active: 'all',
        in_stock: 'all',
        page: 1,
        per_page: 10,
    })

    const { data, isLoading, isError, error, refetch, isFetching } = useProducts(filters)

    const queryClient = useQueryClient()

    const deactivateMutation = useMutation({
        mutationFn: (productId: number) => deleteProduct(productId),

        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['products'] })
        },
    })

    const products = data?.data ?? []
    const meta = data?.meta

    const updateFilter = (
        key: keyof ProductFilters,
        value: string | number,
    ) => {
        setFilters((previous) => ({
            ...previous,
            [key]: value,
            page: key === 'page' ? Number(value) : 1,
        }))
    }

    const formatPrice = (price: string | number) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(Number(price))

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Products
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage products, pricing and inventory.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        to="/products/create"
                        className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Plus size={16} />
                        Add Product
                    </Link>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={isFetching ? 'animate-spin' : ''}
                        />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="relative">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={filters.search}
                            onChange={(event) =>
                                updateFilter('search', event.target.value)
                            }
                            placeholder="Search name, SKU or description..."
                            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <select
                        value={filters.is_active}
                        onChange={(event) =>
                            updateFilter('is_active', event.target.value)
                        }
                        className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                    >
                        <option value="all">All statuses</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>

                    <select
                        value={filters.in_stock}
                        onChange={(event) =>
                            updateFilter('in_stock', event.target.value)
                        }
                        className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                    >
                        <option value="all">All stock levels</option>
                        <option value="true">In Stock</option>
                        <option value="false">Out of Stock</option>
                    </select>
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                {isLoading ? (
                    <div className="p-12 text-center text-sm text-slate-500">
                        Loading products...
                    </div>
                ) : isError ? (
                    <div className="p-12 text-center">
                        <p className="text-sm text-red-600">
                            {error instanceof Error
                                ? error.message
                                : 'Failed to load products.'}
                        </p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-3 text-sm font-medium text-blue-600 hover:underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : products.length === 0 ? (
                    <div className="p-12 text-center">
                        <Package className="mx-auto mb-3 text-slate-400" size={32} />
                        <p className="font-medium text-slate-700">
                            No products found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-212.5 text-left text-sm">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-5 py-4">Product</th>
                                        <th className="px-5 py-4">SKU</th>
                                        <th className="px-5 py-4">Price</th>
                                        <th className="px-5 py-4">Stock</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {products.map((product) => (
                                        <tr key={product.id} className="hover:bg-slate-50">
                                            <td className="px-5 py-4">
                                                <p className="font-medium text-slate-900">
                                                    {product.name}
                                                </p>
                                                {product.description && (
                                                    <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                                        {product.description}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-5 py-4 font-mono text-xs text-slate-600">
                                                {product.sku}
                                            </td>

                                            <td className="px-5 py-4 font-medium text-slate-700">
                                                {formatPrice(product.price)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={
                                                        product.stock_quantity > 0
                                                            ? 'text-slate-700'
                                                            : 'font-medium text-red-600'
                                                    }
                                                >
                                                    {product.stock_quantity}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${product.is_active
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-slate-100 text-slate-600'
                                                        }`}
                                                >
                                                    {product.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        to={`/products/${product.id}/edit`}
                                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                                                    >
                                                        <Pencil size={15} />
                                                        Edit
                                                    </Link>

                                                    {product.is_active && (
                                                        <button
                                                            type="button"
                                                            disabled={deactivateMutation.isPending}
                                                            onClick={() => {
                                                                const confirmed = window.confirm(
                                                                    `Are you sure you want to deactivate "${product.name}"?`
                                                                )

                                                                if (confirmed) {
                                                                    deactivateMutation.mutate(product.id)
                                                                }
                                                            }}
                                                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                        >
                                                            <Power size={15} />
                                                            Deactivate
                                                        </button>
                                                    )}

                                                    {!product.is_active && (
                                                        <span className="text-xs text-slate-400">
                                                            Inactive
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-slate-500">
                                Showing {products.length} of {meta?.total ?? 0} products
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={!meta || meta.current_page <= 1}
                                    onClick={() =>
                                        updateFilter('page', filters.page - 1)
                                    }
                                    className="rounded-lg border border-slate-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Previous page"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span className="text-sm text-slate-600">
                                    Page {meta?.current_page ?? 1} of {meta?.last_page ?? 1}
                                </span>

                                <button
                                    type="button"
                                    disabled={!meta || meta.current_page >= meta.last_page}
                                    onClick={() =>
                                        updateFilter('page', filters.page + 1)
                                    }
                                    className="rounded-lg border border-slate-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Next page"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
