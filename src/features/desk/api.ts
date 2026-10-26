import { apiRequest } from '@/api/client'
import type { Pagination } from '@/features/tickets/model'
import type { PermissionScope } from '@/features/keys/scopes'

export type Notice = {
  id: string
  type: string
  title: string
  message: string
  entityType: string | null
  entityId: string | null
  isRead: boolean
  createdAt: string
}

export function listNotices(page = 1, isRead?: boolean) {
  return apiRequest<{ notifications: Notice[]; pagination: Pagination }>('/notifications', {
    query: { page, limit: 20, ...(isRead === undefined ? {} : { isRead }) },
  })
}

export function markNoticeRead(id: string) {
  return apiRequest<Notice>(`/notifications/${id}/read`, { method: 'PATCH' })
}

export function markAllNoticesRead() {
  return apiRequest<{ updatedCount: number }>('/notifications/read-all', { method: 'PATCH' })
}

export type WorkflowRow = {
  id: string
  name: string
  description: string | null
  triggerEvent: string
  isActive: boolean
}

export type WorkflowDetail = WorkflowRow & {
  conditions: Array<{ field: string; operator: string; value: string }>
  actions: Array<{ type: string; configuration: Record<string, unknown>; executionOrder: number }>
  executions: Array<{
    id: string
    status: string
    error: string | null
    triggerEntityType: string | null
    triggerEntityId: string | null
    createdAt: string
  }>
}

export function listWorkflows(active: boolean) {
  return apiRequest<{ workflows: WorkflowRow[]; pagination: Pagination }>('/workflows', {
    query: { isActive: active, limit: 100 },
  })
}

export function getWorkflow(id: string) {
  return apiRequest<WorkflowDetail>(`/workflows/${id}`)
}

export function createWorkflow(body: {
  organizationId: string
  name: string
  triggerEvent: string
  conditions?: Array<{ field: string; operator: string; value: string }>
  actions: Array<{ type: string; configuration: Record<string, string>; executionOrder: number }>
}) {
  return apiRequest<WorkflowDetail>('/workflows', { method: 'POST', body })
}

export function setWorkflowActive(id: string, active: boolean) {
  return apiRequest<WorkflowDetail>(`/workflows/${id}/${active ? 'activate' : 'deactivate'}`, { method: 'PATCH' })
}

export type AuditRow = {
  id: string
  action: string
  entityType: string
  entityId: string | null
  oldValues: unknown
  newValues: unknown
  createdAt: string
}

export function listAudit(page = 1) {
  return apiRequest<{ auditLogs: AuditRow[]; pagination: Pagination }>('/audit-logs', { query: { page, limit: 20 } })
}

export type ApiKeyRow = {
  id: string
  name: string
  keyPrefix: string
  scopes: string[]
  expiresAt: string | null
  lastUsedAt: string | null
  revokedAt: string | null
  createdAt: string
}

export function listApiKeys(page = 1) {
  return apiRequest<{ apiKeys: ApiKeyRow[]; pagination: Pagination }>('/api-keys', { query: { page, limit: 20 } })
}

export function createApiKey(body: { organizationId: string; name: string; scopes: PermissionScope[]; expiresAt?: string }) {
  return apiRequest<ApiKeyRow & { secret: string }>('/api-keys', { method: 'POST', body })
}

export function revokeApiKey(id: string) {
  return apiRequest<ApiKeyRow>(`/api-keys/${id}/revoke`, { method: 'PATCH' })
}
