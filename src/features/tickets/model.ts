export const ticketStatuses = [
  'OPEN',
  'IN_PROGRESS',
  'WAITING_CUSTOMER',
  'RESOLVED',
  'CLOSED',
] as const

export const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const

export type TicketStatus = (typeof ticketStatuses)[number]
export type Priority = (typeof priorities)[number]
export type TicketAction = 'start' | 'pending' | 'resolve' | 'close' | 'reopen'

export type NamedRef = { id: string; name: string; email?: string | null }

export type Ticket = {
  id: string
  subject: string
  description: string | null
  status: TicketStatus
  priority: Priority
  openedAt: string
  resolvedAt: string | null
  closedAt: string | null
  slaDueAt: string | null
  firstResponseAt: string | null
  createdAt: string
  updatedAt: string
  customer: NamedRef | null
  project: { id: string; name: string } | null
  category: { id: string; name: string } | null
  assignedTo: NamedRef | null
  slaPolicy: { id: string; name: string } | null
  organization?: { id: string; name: string; slug: string }
}

export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type TicketSummary = {
  byStatus: Record<Exclude<TicketStatus, 'CLOSED'>, number>
  byPriority: Record<Priority, number>
  resolutionSla: { AT_RISK: number; BREACHED: number }
}

export function actionsFor(status: TicketStatus): TicketAction[] {
  if (status === 'OPEN') return ['start', 'resolve']
  if (status === 'IN_PROGRESS') return ['pending', 'resolve']
  if (status === 'WAITING_CUSTOMER') return ['start']
  if (status === 'RESOLVED') return ['reopen', 'close']
  return []
}

export function statusMark(status: TicketStatus) {
  if (status === 'OPEN') return 'mark-open'
  if (status === 'IN_PROGRESS') return 'mark-progress'
  if (status === 'WAITING_CUSTOMER') return 'mark-wait'
  if (status === 'RESOLVED') return 'mark-resolved'
  return 'mark-closed'
}

export function priorityMark(priority: Priority) {
  if (priority === 'URGENT' || priority === 'HIGH') return 'mark-urgent'
  return ''
}
