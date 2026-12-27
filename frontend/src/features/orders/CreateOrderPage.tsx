import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import axios from 'axios'

import { useOrderOptions } from './hooks/useOrderOptions'
import {
    createOrder,
    updateOrder,
} from './api/orders-api'
import type { CreateOrderPayload } from './api/orders-api'
import { useOrder } from './hooks/useOrder'

type OrderItemInput = {
    rowId: number
    product_id: string
    quantity: number
}

function getTodayDate() {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(value)
}

export default function CreateOrderPage() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const {
        customers,
        products,
        employees,
        isLoading: isOptionsLoading,
        isError: optionsError,
        error: optionsErrorMessage,
        employeesError,
    } = useOrderOptions()

    const [customerId, setCustomerId] = useState('')
    const [assignedTo, setAssignedTo] = useState('')
    const [orderDate, setOrderDate] = useState(getTodayDate())
    const [priority, setPriority] = useState<'low' | 'normal' | 'high'>('normal')
    const [discount, setDiscount] = useState('0')
    const [taxRate, setTaxRate] = useState('18')
    const [notes, setNotes] = useState('')
    const [items, setItems] = useState<OrderItemInput[]>([
        { rowId: 1, product_id: '', quantity: 1 },
    ])
    const [formError, setFormError] = useState('')
    const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({})

    const { id } = useParams<{ id: string }>()

    const orderId = id ? Number(id) : null
    const isEditMode = orderId !== null && Number.isInteger(orderId) && orderId > 0

    const {
        data: existingOrder,
        isLoading: isOrderLoading,
        isError: isOrderError,
        error: orderError,
    } = useOrder(isEditMode ? orderId! : 0)

    const isFormInitialized = useRef(false)

    useEffect(() => {
        if (!isEditMode || !existingOrder || isFormInitialized.current) {
            return
        }

        setCustomerId(String(existingOrder.customer_id))
        setAssignedTo(
            existingOrder.assigned_to
                ? String(existingOrder.assigned_to)
                : '',
        )
        setOrderDate(existingOrder.order_date.slice(0, 10))
        setPriority(existingOrder.priority)
        setDiscount(existingOrder.discount_amount)
        setTaxRate(existingOrder.tax_rate)
        setNotes(existingOrder.notes ?? '')

        setItems(
            existingOrder.items.map((item: { product_id: number; quantity: number }, index: number) => ({
                rowId: index + 1,
                product_id: String(item.product_id),
                quantity: item.quantity,
            })),
        )

        isFormInitialized.current = true
    }, [isEditMode, existingOrder])

    const mutation = useMutation({
        mutationFn: (payload: CreateOrderPayload) => {
            if (isEditMode && orderId) {
                return updateOrder(orderId, payload)
            }

            return createOrder(payload)
        },

        onSuccess: async (order) => {
            await queryClient.invalidateQueries({ queryKey: ['orders'] })

            if (isEditMode && orderId) {
                await queryClient.invalidateQueries({
                    queryKey: ['orders', 'detail', orderId],
                })
                navigate(`/orders/${orderId}`)
                return
            }

            navigate(`/orders/${order.id}`)
        },

        onError: (error) => {
            if (axios.isAxiosError(error)) {
                const responseData = error.response?.data

                setFormError(
                    responseData?.message ??
                    `Unable to ${isEditMode ? 'update' : 'create'} order. Please try again.`,
                )

                setValidationErrors(responseData?.errors ?? {})
            } else {
                setFormError('Something went wrong. Please try again.')
            }
        },
    })

    function updateItem(
        rowId: number,
        field: 'product_id' | 'quantity',
        value: string | number,
    ) {
        setItems((current) =>
            current.map((item) =>
                item.rowId === rowId
                    ? { ...item, [field]: value }
                    : item,
            ),
        )
    }

    function addItem() {
        setItems((current) => [
            ...current,
            {
                rowId: Math.max(0, ...current.map((item) => item.rowId)) + 1,
                product_id: '',
                quantity: 1,
            },
        ])
    }

    function removeItem(rowId: number) {
        setItems((current) => current.filter((item) => item.rowId !== rowId))
    }

    const selectedProductIds = items
        .map((item) => item.product_id)
        .filter(Boolean)

    const estimatedSubtotal = items.reduce((total, item) => {
        const product = products.find(
            (product) => product.id === Number(item.product_id),
        )

        return total + (product ? Number(product.price) * item.quantity : 0)
    }, 0)

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()

        setFormError('')
        setValidationErrors({})

        if (!customerId) {
            setFormError('Please select a customer.')
            return
        }

        if (items.length === 0 || items.some((item) => !item.product_id)) {
            setFormError('Please select a product for every order item.')
            return
        }

        if (items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)) {
            setFormError('Every product quantity must be at least 1.')
            return
        }

        if (new Set(selectedProductIds).size !== selectedProductIds.length) {
            setFormError('A product cannot be added more than once.')
            return
        }

        const discountAmount = Number(discount)
        const tax = Number(taxRate)

        if (!Number.isFinite(discountAmount) || discountAmount < 0) {
            setFormError('Discount must be a valid non-negative amount.')
            return
        }

        if (!Number.isFinite(tax) || tax < 0 || tax > 100) {
            setFormError('Tax rate must be between 0 and 100.')
            return
        }

        const payload: CreateOrderPayload = {
            customer_id: Number(customerId),
            assigned_to: assignedTo ? Number(assignedTo) : null,
            order_date: orderDate,
            priority,
            notes: notes.trim(),
            discount_amount: discountAmount,
            tax_rate: tax,
            items: items.map((item) => ({
                product_id: Number(item.product_id),
                quantity: item.quantity,
            })),
        }

        mutation.mutate(payload)
    }

    if (isEditMode && isOrderLoading) {
        return (
            <div className="p-6 text-sm text-slate-500">
                Loading order details...
            </div>
        )
    }

    if (isEditMode && isOrderError) {
        return (
            <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-5">
                <p className="font-medium text-red-700">
                    Unable to load order.
                </p>
                <p className="mt-1 text-sm text-red-600">
                    {orderError instanceof Error
                        ? orderError.message
                        : 'Please try again.'}
                </p>
                <Link to="/orders" className="mt-3 inline-block text-sm text-blue-600">
                    Back to Orders
                </Link>
            </div>
        )
    }

    if (isOptionsLoading) {
        return (
            <div className="p-6 text-sm text-slate-500">
                Loading order form options...
            </div>
        )
    }

    if (optionsError) {
        return (
            <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-5">
                <p className="font-medium text-red-700">
                    Unable to load customers or products.
                </p>
                <p className="mt-1 text-sm text-red-600">
                    {optionsErrorMessage instanceof Error
                        ? optionsErrorMessage.message
                        : 'Please refresh and try again.'}
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-3">
                <Link
                    to="/orders"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                    aria-label="Back to orders"
                >
                    <ArrowLeft size={18} />
                </Link>

                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">
                        {isEditMode ? 'Edit Order' : 'Create Order'}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {isEditMode
                            ? 'Update customer information, products and order preferences.'
                            : 'Add customer information and products to create an order.'}
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {formError && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        {formError}

                        {Object.entries(validationErrors).length > 0 && (
                            <ul className="mt-2 list-inside list-disc">
                                {Object.entries(validationErrors).map(([field, messages]) =>
                                    messages.map((message, index) => (
                                        <li key={`${field}-${index}`}>
                                            {field}: {message}
                                        </li>
                                    )),
                                )}
                            </ul>
                        )}
                    </div>
                )}

                {/* Order information */}
                <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div>
                        <h2 className="font-semibold text-slate-900">Order Information</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Select the customer and order preferences.
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Customer <span className="text-red-500">*</span>
                            </label>

                            <select
                                required
                                value={customerId}
                                onChange={(event) => setCustomerId(event.target.value)}
                                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            >
                                <option value="">Select customer</option>
                                {customers.map((customer) => (
                                    <option key={customer.id} value={customer.id}>
                                        {customer.name} ({customer.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Assign Employee
                            </label>

                            <select
                                value={assignedTo}
                                onChange={(event) => setAssignedTo(event.target.value)}
                                disabled={Boolean(employeesError)}
                                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                            >
                                <option value="">Unassigned</option>
                                {employees.map((employee) => (
                                    <option key={employee.id} value={employee.id}>
                                        {employee.name} ({employee.role})
                                    </option>
                                ))}
                            </select>

                            {employeesError && (
                                <p className="mt-1 text-xs text-amber-600">
                                    Employee assignment is unavailable for your role.
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Order Date <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="date"
                                required
                                value={orderDate}
                                onChange={(event) => setOrderDate(event.target.value)}
                                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Priority <span className="text-red-500">*</span>
                            </label>

                            <select
                                value={priority}
                                onChange={(event) =>
                                    setPriority(event.target.value as typeof priority)
                                }
                                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            >
                                <option value="low">Low</option>
                                <option value="normal">Normal</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>
                </section>

                {/* Order items */}
                <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-semibold text-slate-900">Order Items</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Select products and specify quantities.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={addItem}
                            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                        >
                            <Plus size={16} />
                            Add Product
                        </button>
                    </div>

                    <div className="space-y-3">
                        {items.map((item, index) => {
                            const selectedProduct = products.find(
                                (product) => product.id === Number(item.product_id),
                            )

                            return (
                                <div
                                    key={item.rowId}
                                    className="grid gap-3 rounded-lg border border-slate-200 p-4 md:grid-cols-[minmax(0,1fr)_120px_150px_40px] md:items-end"
                                >
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Product {index + 1}
                                        </label>

                                        <select
                                            required
                                            value={item.product_id}
                                            onChange={(event) =>
                                                updateItem(item.rowId, 'product_id', event.target.value)
                                            }
                                            className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                                        >
                                            <option value="">Select product</option>

                                            {products.map((product) => (
                                                <option
                                                    key={product.id}
                                                    value={product.id}
                                                    disabled={
                                                        selectedProductIds.includes(String(product.id)) &&
                                                        item.product_id !== String(product.id)
                                                    }
                                                >
                                                    {product.name} ({product.sku})
                                                </option>
                                            ))}
                                        </select>

                                        {selectedProduct && (
                                            <p className="mt-1 text-xs text-slate-500">
                                                Price: {formatCurrency(Number(selectedProduct.price))}
                                                {' · '}
                                                Stock: {selectedProduct.stock_quantity}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Quantity
                                        </label>

                                        <input
                                            type="number"
                                            min="1"
                                            required
                                            value={item.quantity}
                                            onChange={(event) =>
                                                updateItem(
                                                    item.rowId,
                                                    'quantity',
                                                    Number(event.target.value),
                                                )
                                            }
                                            className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <p className="mb-1.5 text-sm font-medium text-slate-700">
                                            Line Estimate
                                        </p>
                                        <p className="flex h-11 items-center text-sm font-semibold text-slate-800">
                                            {formatCurrency(
                                                selectedProduct
                                                    ? Number(selectedProduct.price) * item.quantity
                                                    : 0,
                                            )}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => removeItem(item.rowId)}
                                        disabled={items.length === 1}
                                        aria-label={`Remove product ${index + 1}`}
                                        className="flex h-10 w-10 items-center justify-center rounded-lg text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            )
                        })}
                    </div>

                    {products.length === 0 && (
                        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                            No active products are available.
                        </p>
                    )}
                </section>

                {/* Financial information */}
                <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div>
                        <h2 className="font-semibold text-slate-900">Pricing & Notes</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Final financial values will be calculated by the server.
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Discount Amount (₹)
                            </label>

                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={discount}
                                onChange={(event) => setDiscount(event.target.value)}
                                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Tax Rate (%)
                            </label>

                            <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.01"
                                value={taxRate}
                                onChange={(event) => setTaxRate(event.target.value)}
                                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Notes
                            </label>

                            <textarea
                                rows={3}
                                value={notes}
                                onChange={(event) => setNotes(event.target.value)}
                                placeholder="Add any special instructions..."
                                className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600">
                                Estimated Subtotal
                            </span>
                            <span className="text-lg font-semibold text-slate-900">
                                {formatCurrency(estimatedSubtotal)}
                            </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500">
                            Estimate only. Backend recalculates product prices, discount, tax
                            and final total when the order is saved.
                        </p>
                    </div>
                </section>

                {/* Actions */}
                <div className="flex flex-wrap justify-end gap-3">
                    <Link
                        to="/orders"
                        className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={mutation.isPending || products.length === 0}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {mutation.isPending
                            ? isEditMode
                                ? 'Updating Order...'
                                : 'Creating Order...'
                            : isEditMode
                                ? 'Update Order'
                                : 'Create Order'}
                    </button>
                </div>
            </form>
        </div>
    )
}
