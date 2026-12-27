
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Product } from '../types/products'

const productSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(150),
  sku: z.string().trim().min(1, 'SKU is required').max(100),
  description: z.string().nullable(),
  price: z.number().finite().min(0, 'Price cannot be negative'),
  stock_quantity: z
    .number()
    .int('Stock quantity must be a whole number')
    .min(0, 'Stock cannot be negative'),
  is_active: z.boolean(),
})

export type ProductFormValues = z.infer<typeof productSchema>

type ProductFormProps = {
  product?: Product
  onSubmit: (values: ProductFormValues) => void
  isSubmitting: boolean
  serverError?: string | null
}

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700'

export default function ProductForm({
  product,
  onSubmit,
  isSubmitting,
  serverError,
}: ProductFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      sku: '',
      description: '',
      price: 0,
      stock_quantity: 0,
      is_active: true,
    },
  })

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        sku: product.sku,
        description: product.description ?? '',
        price: Number(product.price),
        stock_quantity: product.stock_quantity,
        is_active: product.is_active,
      })
    }
  }, [product, reset])

  return (
    <form
      onSubmit={handleSubmit((values) =>
        onSubmit({
          ...values,
          description: values.description?.trim() || null,
        }),
      )}
      className="space-y-6"
    >
      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Product Name *</label>
          <input
            {...register('name')}
            className={inputClass}
            placeholder="Enter product name"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>SKU *</label>
          <input
            {...register('sku')}
            className={inputClass}
            placeholder="Enter unique SKU"
          />
          {errors.sku && (
            <p className="mt-1 text-xs text-red-600">
              {errors.sku.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Price *</label>
          <input
            type="number"
            step="0.01"
            min="0"
            {...register('price', { valueAsNumber: true })}
            className={inputClass}
            placeholder="Enter product price"
          />
          {errors.price && (
            <p className="mt-1 text-xs text-red-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Stock Quantity *</label>
          <input
            type="number"
            step="1"
            min="0"
            {...register('stock_quantity', { valueAsNumber: true })}
            className={inputClass}
            placeholder="Enter available stock"
          />
          {errors.stock_quantity && (
            <p className="mt-1 text-xs text-red-600">
              {errors.stock_quantity.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea
          {...register('description')}
          rows={4}
          className={inputClass}
          placeholder="Enter product description"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <label className="flex items-center gap-3 text-sm text-slate-700">
        <input
          type="checkbox"
          {...register('is_active')}
          className="h-4 w-4 rounded border-slate-300"
        />
        Product is active
      </label>

      <div className="flex justify-end border-t border-slate-200 pt-5">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? 'Saving...'
            : product
              ? 'Update Product'
              : 'Create Product'}
        </button>
      </div>
    </form>
  )
}
