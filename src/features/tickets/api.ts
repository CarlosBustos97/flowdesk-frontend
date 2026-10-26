import { apiRequest } from '@/api/client'
import type {
  Pagination,
  Priority,
  Ticket,
  TicketAction,
  TicketStatus,
  TicketSummary,
} from '@/features/tickets/model'

export type TicketQuery = {
  page?: number
  limit?: number
  search?: string
  status?: TicketStatus
  priority?: Priority
  customerId?: string
  projectId?: string
  categoryId?: string
  assignedToId?: string
}

export async function listTickets(query: TicketQuery) {
  return apiRequest<{ tickets: Ticket[]; pagination: Pagination }>('/tickets', { query })
}

export async function getTicket(id: string) {
  return apiRequest<Ticket>(`/tickets/${id}`)
}

export async function createTicket(body: {
  organizationId: string
  customerId: string
  subject: string
  description: string
  priority: Priority
  slaPolicyId: string
  projectId?: string
  categoryId?: string
  assignedToId?: string
}) {
  return apiRequest<Ticket>('/tickets', { method: 'POST', body })
}

export async function updateTicket(
  id: string,
  body: {
    customerId?: string
    subject?: string
    description?: string
    projectId?: string
    categoryId?: string
    assignedToId?: string
  },
) {
  return apiRequest<Ticket>(`/tickets/${id}`, { method: 'PATCH', body })
}

export async function changeTicket(id: string, action: TicketAction) {
  return apiRequest<Ticket>(`/tickets/${id}/${action}`, { method: 'PATCH' })
}

export async function ticketReport() {
  return apiRequest<TicketSummary>('/reports/tickets-summary')
}

export type Comment = {
  id: string
  content: string
  isInternal: boolean
  createdAt: string
  user: { id: string; name: string; email: string }
}

export async function listComments(ticketId: string, page = 1) {
  return apiRequest<{ comments: Comment[]; pagination: Pagination }>(
    `/tickets/${ticketId}/comments`,
    { query: { page, limit: 20 } },
  )
}

export async function createComment(ticketId: string, content: string, isInternal: boolean) {
  return apiRequest<Comment>(`/tickets/${ticketId}/comments`, {
    method: 'POST',
    body: { content, isInternal },
  })
}

export async function deleteComment(id: string) {
  return apiRequest<unknown>(`/comments/${id}`, { method: 'DELETE' })
}

export type AttachmentRow = {
  id: string
  originalName: string
  mimeType: string
  fileSize: number
  createdAt: string
}

export async function listAttachments(ticketId: string) {
  const body = await apiRequest<{ data: AttachmentRow[]; pagination: Pagination }>(
    `/tickets/${ticketId}/attachments`,
    { query: { limit: 50 } },
  )
  return {
    attachments: body.data.map((item) => ({
      id: item.id,
      originalName: item.originalName,
      mimeType: item.mimeType,
      fileSize: item.fileSize,
      createdAt: item.createdAt,
    })),
    pagination: body.pagination,
  }
}

export async function uploadAttachment(ticketId: string, file: File) {
  const form = new FormData()
  form.append('file', file)
  return apiRequest<{ message?: string }>(`/tickets/${ticketId}/attachments`, {
    method: 'POST',
    formData: form,
  })
}

export async function deleteAttachment(id: string) {
  return apiRequest<{ message?: string }>(`/attachments/${id}`, { method: 'DELETE' })
}

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024
export const ALLOWED_ATTACHMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'text/plain']

export function attachmentProblem(file: File) {
  if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) return 'type' as const
  if (file.size > MAX_ATTACHMENT_BYTES) return 'size' as const
  return null
}
