import { useQuery } from '@tanstack/react-query'
import {
  getCustomerOptions,
  getProductOptions,
  getEmployeeOptions,
} from '../api/order-options-api'

export function useOrderOptions() {
  const customersQuery = useQuery({
    queryKey: ['order-options', 'customers'],
    queryFn: getCustomerOptions,
    staleTime: 5 * 60 * 1000,
  })

  const productsQuery = useQuery({
    queryKey: ['order-options', 'products'],
    queryFn: getProductOptions,
    staleTime: 5 * 60 * 1000,
  })

  const employeesQuery = useQuery({
    queryKey: ['order-options', 'employees'],
    queryFn: getEmployeeOptions,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  return {
    customers: customersQuery.data ?? [],
    products: productsQuery.data ?? [],
    employees: employeesQuery.data ?? [],

    isLoading:
      customersQuery.isLoading || productsQuery.isLoading,

    isError:
      customersQuery.isError || productsQuery.isError,

    error:
      customersQuery.error || productsQuery.error,

    employeesError: employeesQuery.error,
  }
}