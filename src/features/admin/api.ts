import { apiRequest } from '@/api/client'
import type { Pagination, Priority } from '@/features/tickets/model'
import type { ProjectStatus } from '@/features/admin/project-actions'

export type DirectoryStatus = 'ACTIVE' | 'INACTIVE'
export type MemberStatus = 'INVITED' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'

export type Customer = {
  id: string
  name: string
  email: string | null
  phone: string | null
  company: string | null
  status: DirectoryStatus
  address?: string | null
  notes?: string | null
}

export type Project = {
  id: string
  name: string
  description: string | null
  status: ProjectStatus
  priority: Priority
  startDate?: string | null
  dueDate?: string | null
  customer?: { id: string; name: string } | null
}

export type Member = {
  id: string
  name: string
  email: string
  status: MemberStatus
}

export type Category = {
  id: string
  name: string
  description: string | null
  isActive: boolean
}

export type Policy = {
  id: string
  name: string
  priority: Priority
  firstResponseMinutes: number
  resolutionMinutes: number
  isActive: boolean
  slaCalendar?: { id: string; name: string } | null
}

export type WorkCalendar = {
  id: string
  name: string
  timezone: string
  isActive: boolean
}

export type BusinessHour = { dayOfWeek: number; startTime: string; endTime: string }
export type Holiday = { id: string; date: string; name: string }

export function listCustomers(page = 1) {
  return apiRequest<{ customers: Customer[]; pagination: Pagination }>('/customers', { query: { page, limit: 20 } })
}

export function getCustomer(id: string) {
  return apiRequest<Customer>(`/customers/${id}`)
}

export function createCustomer(body: { organizationId: string; name: string; email?: string; phone?: string; company?: string }) {
  return apiRequest<Customer>('/customers', { method: 'POST', body })
}

export function updateCustomer(id: string, body: Partial<Pick<Customer, 'name' | 'email' | 'phone' | 'company' | 'address' | 'notes'>>) {
  return apiRequest<Customer>(`/customers/${id}`, { method: 'PATCH', body })
}

export function setCustomerActive(id: string, active: boolean) {
  return apiRequest<Customer>(`/customers/${id}/${active ? 'enable' : 'deactivate'}`, { method: 'PATCH' })
}

export function listProjects(page = 1) {
  return apiRequest<{ projects: Project[]; pagination: Pagination }>('/projects', { query: { page, limit: 20 } })
}

export function getProject(id: string) {
  return apiRequest<Project>(`/projects/${id}`)
}

export function createProject(body: {
  organizationId: string
  customerId: string
  name: string
  priority?: Priority
  description?: string
}) {
  return apiRequest<Project>('/projects', { method: 'POST', body })
}

export function setProjectStatus(id: string, action: 'activate' | 'hold' | 'complete' | 'cancel') {
  return apiRequest<Project>(`/projects/${id}/${action}`, { method: 'PATCH' })
}

export function listMembers(page = 1) {
  return apiRequest<{ users: Member[]; pagination: Pagination }>('/users', { query: { page, limit: 20 } })
}

export async function getMember(id: string) {
  const data = await apiRequest<{ user: Member }>(`/users/${id}`)
  return data.user
}

export async function createMember(body: { name: string; email: string; password: string; organizationId: string; roleId: string }) {
  const data = await apiRequest<{ user: Member }>('/users', { method: 'POST', body })
  return data.user
}

export async function updateMember(id: string, body: { name?: string; email?: string; status?: MemberStatus; roleId?: string }) {
  const data = await apiRequest<{ user: Member }>(`/users/${id}`, { method: 'PATCH', body })
  return data.user
}

export async function disableMember(id: string) {
  const data = await apiRequest<{ user: Member }>(`/users/${id}`, { method: 'DELETE' })
  return data.user
}

export function listCategories(active: boolean) {
  return apiRequest<{ ticketCategories: Category[]; pagination: Pagination }>('/ticket-categories', {
    query: { isActive: active, limit: 100 },
  })
}

export function createCategory(body: { organizationId: string; name: string; description?: string }) {
  return apiRequest<Category>('/ticket-categories', { method: 'POST', body })
}

export function updateCategory(id: string, body: { name?: string; description?: string }) {
  return apiRequest<Category>(`/ticket-categories/${id}`, { method: 'PATCH', body })
}

export function setCategoryActive(id: string, active: boolean) {
  return apiRequest<Category>(`/ticket-categories/${id}/${active ? 'activate' : 'deactivate'}`, { method: 'PATCH' })
}

export function listPolicies(active: boolean) {
  return apiRequest<{ slaPolicies: Policy[]; pagination: Pagination }>('/sla-policies', {
    query: { isActive: active, limit: 100 },
  })
}

export function createPolicy(body: {
  organizationId: string
  name: string
  priority: Priority
  firstResponseMinutes: number
  resolutionMinutes: number
  slaCalendarId: string
}) {
  return apiRequest<Policy>('/sla-policies', { method: 'POST', body })
}

export function setPolicyActive(id: string, active: boolean) {
  return apiRequest<Policy>(`/sla-policies/${id}/${active ? 'activate' : 'deactivate'}`, { method: 'PATCH' })
}

export function listCalendars(active: boolean) {
  return apiRequest<{ slaCalendars: WorkCalendar[]; pagination: Pagination }>('/sla-calendars', {
    query: { isActive: active, limit: 100 },
  })
}

export function createCalendar(body: { organizationId: string; name: string; timezone: string }) {
  return apiRequest<WorkCalendar>('/sla-calendars', { method: 'POST', body })
}

export function listHours(id: string) {
  return apiRequest<BusinessHour[]>(`/sla-calendars/${id}/business-hours`)
}

export function saveHours(id: string, businessHours: BusinessHour[]) {
  return apiRequest<BusinessHour[]>(`/sla-calendars/${id}/business-hours`, { method: 'PUT', body: { businessHours } })
}

export function listHolidays(id: string) {
  return apiRequest<Holiday[]>(`/sla-calendars/${id}/holidays`)
}

export function createHoliday(id: string, body: { date: string; name: string }) {
  return apiRequest<Holiday>(`/sla-calendars/${id}/holidays`, { method: 'POST', body })
}

export function deleteHoliday(calendarId: string, holidayId: string) {
  return apiRequest<unknown>(`/sla-calendars/${calendarId}/holidays/${holidayId}`, { method: 'DELETE' })
}
