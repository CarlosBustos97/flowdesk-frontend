import { apiRequest } from '@/api/client'
import type { Pagination, Priority } from '@/features/tickets/model'

export type Option = { id: string; name: string; email?: string | null; priority?: Priority }

export async function customerOptions() {
  const data = await apiRequest<{ customers: Option[]; pagination: Pagination }>('/customers', {
    query: { limit: 100, status: 'ACTIVE' },
  })
  return data.customers
}

export async function projectOptions(customerId?: string) {
  const data = await apiRequest<{ projects: Option[]; pagination: Pagination }>('/projects', {
    query: { limit: 100, ...(customerId ? { customerId } : {}) },
  })
  return data.projects
}

export async function categoryOptions() {
  const data = await apiRequest<{ ticketCategories: Option[]; pagination: Pagination }>(
    '/ticket-categories',
    { query: { limit: 100 } },
  )
  return data.ticketCategories
}

export async function userOptions() {
  const data = await apiRequest<{ users: Option[]; pagination: Pagination }>('/users', {
    query: { limit: 100 },
  })
  return data.users
}

export async function policyOptions(priority: Priority) {
  const data = await apiRequest<{
    slaPolicies: Array<Option & { priority: Priority; isActive: boolean }>
    pagination: Pagination
  }>('/sla-policies', { query: { limit: 100, priority } })
  return data.slaPolicies
}
