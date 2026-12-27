
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import axios from 'axios'

import ProductForm from './components/ProductForm'
import {
  createProduct,
  getProduct,
  updateProduct,
} from './api/products-api'
import type { ProductFormValues } from './components/ProductForm'
import type { ProductPayload } from './types/products'

export default function ProductFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const isEdit = Boolean(id)
  const productId = Number(id)

  const [serverError, setServerError] = useState<string | null>(null)

  const productQuery = useQuery({
    queryKey: ['products', 'detail', productId],
    queryFn: () => getProduct(productId),
    enabled: isEdit && Number.isInteger(productId) && productId > 0,
  })

  const mutation = useMutation({
    mutationFn: (payload: ProductPayload) =>
      isEdit
        ? updateProduct(productId, payload)
        : createProduct(payload),

    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ['products'] })

      queryClient.setQueryData(
        ['products', 'detail', response.data.id],
        response,
      )

      navigate('/products')
    },

    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const errors = error.response?.data?.errors

        if (errors && typeof errors === 'object') {
          const firstError = Object.values(errors).flat()[0]
          setServerError(String(firstError))
          return
        }

        setServerError(
          error.response?.data?.message ?? 'Unable to save product.',
        )
        return
      }

      setServerError('Something went wrong. Please try again.')
    },
  })

  const handleSubmit = (values: ProductFormValues) => {
    setServerError(null)

    const payload: ProductPayload = {
      ...values,
      price: Number(values.price),
      stock_quantity: Number(values.stock_quantity),
      description: values.description || null,
    }

    mutation.mutate(payload)
  }

  if (isEdit && (!Number.isInteger(productId) || productId <= 0)) {
    return <p className="p-6 text-red-600">Invalid product ID.</p>
  }

  if (isEdit && productQuery.isLoading) {
    return <p className="p-6 text-slate-500">Loading product...</p>
  }

  if (isEdit && productQuery.isError) {
    return (
      <div className="p-6">
        <p className="text-red-600">Unable to load product.</p>
        <Link to="/products" className="mt-3 inline-block text-blue-600">
          Back to products
        </Link>
      </div>
    )
  }

  const product = productQuery.data?.data

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={16} />
        Back to Products
      </Link>

      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          {isEdit ? 'Edit Product' : 'Create Product'}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {isEdit
            ? 'Update product information.'
            : 'Add a new product to your inventory.'}
        </p>
      </div>

      {(!isEdit || product) && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <ProductForm
            product={product}
            onSubmit={handleSubmit}
            isSubmitting={mutation.isPending}
            serverError={serverError}
          />
        </div>
      )}
    </div>
  )
}
