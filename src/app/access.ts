import { ApiError } from '@/api/http'

export type AccessSection =
  | 'tickets'
  | 'customers'
  | 'projects'
  | 'users'
  | 'categories'
  | 'slaPolicies'
  | 'slaCalendars'
  | 'workflows'
  | 'reports'
  | 'audit'
  | 'apiKeys'
  | 'notifications'

export type ProbeStatus = 'unknown' | 'allowed' | 'forbidden' | 'error'

export type ProbeTarget = {
  path: string
  query?: Record<string, string>
}

export const probeTargets: Record<AccessSection, ProbeTarget> = {
  tickets: { path: '/tickets', query: { limit: '1' } },
  customers: { path: '/customers', query: { limit: '1' } },
  projects: { path: '/projects', query: { limit: '1' } },
  users: { path: '/users', query: { limit: '1' } },
  categories: { path: '/ticket-categories', query: { limit: '1' } },
  slaPolicies: { path: '/sla-policies', query: { limit: '1' } },
  slaCalendars: { path: '/sla-calendars', query: { limit: '1' } },
  workflows: { path: '/workflows', query: { limit: '1' } },
  reports: { path: '/reports/tickets-summary' },
  audit: { path: '/audit-logs', query: { limit: '1' } },
  apiKeys: { path: '/api-keys', query: { limit: '1' } },
  notifications: { path: '/notifications/count-unread' },
}

export function classifyProbeError(error: unknown): Exclude<ProbeStatus, 'unknown' | 'allowed'> | 'expired' {
  if (error instanceof ApiError && error.status === 403) return 'forbidden'
  if (error instanceof ApiError && error.status === 401) return 'expired'
  return 'error'
}
