
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import axios from 'axios'

import CustomerForm from './components/CustomerForm'
import { createCustomer, getCustomer, updateCustomer } from './api/customers-api'
import type { CustomerFormValues } from './components/CustomerForm'
import type { CustomerPayload } from './types/customers'

export default function CustomerFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const isEdit = Boolean(id)
  const customerId = Number(id)

  const [serverError, setServerError] = useState<string | null>(null)

  const customerQuery = useQuery({
    queryKey: ['customers', 'detail', customerId],
    queryFn: () => getCustomer(customerId),
    enabled: isEdit && Number.isInteger(customerId) && customerId > 0,
  })

  const mutation = useMutation({
    mutationFn: (payload: CustomerPayload) =>
      isEdit
        ? updateCustomer(customerId, payload)
        : createCustomer(payload),

    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ['customers'] })
      queryClient.setQueryData(
        ['customers', 'detail', response.data.id],
        response,
      )
      navigate('/customers')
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
          error.response?.data?.message ?? 'Unable to save customer.',
        )
        return
      }

      setServerError('Something went wrong. Please try again.')
    },
  })

  const handleSubmit = (values: CustomerFormValues) => {
    setServerError(null)

    const payload: CustomerPayload = {
      ...values,
      email: values.email || null,
      phone: values.phone || null,
      company_name: values.company_name || null,
      address: values.address || null,
      city: values.city || null,
      state: values.state || null,
      postal_code: values.postal_code || null,
      country: values.country || null,
    }

    mutation.mutate(payload)
  }

  if (isEdit && (!Number.isInteger(customerId) || customerId <= 0)) {
    return <p className="p-6 text-red-600">Invalid customer ID.</p>
  }

  if (isEdit && customerQuery.isLoading) {
    return <p className="p-6 text-slate-500">Loading customer...</p>
  }

  if (isEdit && customerQuery.isError) {
    return (
      <div className="p-6">
        <p className="text-red-600">Unable to load customer.</p>
        <Link to="/customers" className="mt-3 inline-block text-blue-600">
          Back to customers
        </Link>
      </div>
    )
  }

  const customer = customerQuery.data?.data

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <Link
        to="/customers"
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={16} />
        Back to Customers
      </Link>

      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          {isEdit ? 'Edit Customer' : 'Create Customer'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isEdit
            ? 'Update customer information.'
            : 'Add a new customer to your system.'}
        </p>
      </div>

      {(!isEdit || customer) && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <CustomerForm
            customer={customer}
            onSubmit={handleSubmit}
            isSubmitting={mutation.isPending}
            serverError={serverError}
          />
        </div>
      )}
    </div>
  )
}
