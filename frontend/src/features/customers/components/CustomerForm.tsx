
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Customer } from '../types/customers'

const customerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150),
  email: z.union([
    z.literal(''),
    z.string().email('Enter a valid email').max(255),
  ]),
  phone: z.string().max(20, 'Maximum 20 characters').nullable(),
  company_name: z.string().max(150, 'Maximum 150 characters').nullable(),
  address: z.string().nullable(),
  city: z.string().max(100, 'Maximum 100 characters').nullable(),
  state: z.string().max(100, 'Maximum 100 characters').nullable(),
  postal_code: z.string().max(20, 'Maximum 20 characters').nullable(),
  country: z.string().max(100, 'Maximum 100 characters').nullable(),
  is_active: z.boolean(),
})

export type CustomerFormValues = z.infer<typeof customerSchema>

type CustomerFormProps = {
  customer?: Customer
  onSubmit: (values: CustomerFormValues) => void
  isSubmitting: boolean
  serverError?: string | null
}

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700'

export default function CustomerForm({
  customer,
  onSubmit,
  isSubmitting,
  serverError,
}: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      company_name: '',
      address: '',
      city: '',
      state: '',
      postal_code: '',
      country: '',
      is_active: true,
    },
  })

  useEffect(() => {
    if (customer) {
      reset({
        name: customer.name,
        email: customer.email ?? '',
        phone: customer.phone ?? '',
        company_name: customer.company_name ?? '',
        address: customer.address ?? '',
        city: customer.city ?? '',
        state: customer.state ?? '',
        postal_code: customer.postal_code ?? '',
        country: customer.country ?? '',
        is_active: customer.is_active,
      })
    }
  }, [customer, reset])

  const fields = [
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'phone', label: 'Phone', type: 'text' },
    { name: 'company_name', label: 'Company Name', type: 'text' },
    { name: 'city', label: 'City', type: 'text' },
    { name: 'state', label: 'State', type: 'text' },
    { name: 'postal_code', label: 'Postal Code', type: 'text' },
    { name: 'country', label: 'Country', type: 'text' },
  ] as const

  return (
    <form
      onSubmit={handleSubmit((values) =>
        onSubmit({
          ...values,
          email: values.email || "",
          phone: values.phone || null,
          company_name: values.company_name || null,
          address: values.address || null,
          city: values.city || null,
          state: values.state || null,
          postal_code: values.postal_code || null,
          country: values.country || null,
        }),
      )}
      className="space-y-6"
    >
      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <div>
        <label className={labelClass}>Customer Name *</label>
        <input
          {...register('name')}
          className={inputClass}
          placeholder="Enter customer name"
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name}>
            <label className={labelClass}>{field.label}</label>
            <input
              type={field.type}
              {...register(field.name)}
              className={inputClass}
              placeholder={`Enter ${field.label.toLowerCase()}`}
            />
            {errors[field.name] && (
              <p className="mt-1 text-xs text-red-600">
                {errors[field.name]?.message}
              </p>
            )}
          </div>
        ))}
      </div>

      <div>
        <label className={labelClass}>Address</label>
        <textarea
          {...register('address')}
          rows={3}
          className={inputClass}
          placeholder="Enter full address"
        />
      </div>

      <label className="flex items-center gap-3 text-sm text-slate-700">
        <input
          type="checkbox"
          {...register('is_active')}
          className="h-4 w-4 rounded border-slate-300"
        />
        Customer is active
      </label>

      <div className="flex justify-end border-t border-slate-200 pt-5">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? 'Saving...'
            : customer
              ? 'Update Customer'
              : 'Create Customer'}
        </button>
      </div>
    </form>
  )
}
