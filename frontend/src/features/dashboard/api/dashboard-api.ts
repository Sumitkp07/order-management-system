import { api } from '../../../lib/api'
import type {
    DashboardApiResponse,
    DashboardData,
    RevenuePeriod,
} from '../types/dashboard'

export async function getDashboard(period: RevenuePeriod = 'daily'): Promise<DashboardData> {
    const response = await api.get<DashboardApiResponse>('/dashboard', { params: { period } })
    return response.data.data
}