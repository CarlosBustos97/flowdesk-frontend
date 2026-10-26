import { clearStoredSession, readStoredSession } from '@/api/session-vault'
import { ApiError, parseBody, tripUnauthorized } from '@/api/http'

export type QueryValue = string | number | boolean | undefined | null

export type RequestOptions = {
  method?: string
  query?: Record<string, QueryValue>
  body?: unknown
  formData?: FormData
  auth?: boolean
  signal?: AbortSignal
}

type UnauthorizedHandler = () => void

let onUnauthorized: UnauthorizedHandler = () => {}

export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  onUnauthorized = handler
}

export function apiBaseUrl() {
  return import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? ''
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers()
  const useAuth = options.auth !== false

  if (useAuth) {
    const session = readStoredSession()
    if (session) headers.set('Authorization', `Bearer ${session.token}`)
  }

  if (options.body !== undefined) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? (options.body || options.formData ? 'POST' : 'GET'),
      headers,
      body: options.formData ?? (options.body !== undefined ? JSON.stringify(options.body) : undefined),
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0)
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('text/html')) {
    throw new ApiError(response.status, 'Unexpected HTML response')
  }

  const payload = await readJson(response)
  const parsed = parseBody(payload)

  if (!response.ok || !parsed.ok) {
    const message = parsed.ok ? undefined : parsed.message
    const details = parsed.ok ? undefined : parsed.details
    if (response.status === 401 && useAuth) {
      tripUnauthorized(() => {
        clearStoredSession()
        onUnauthorized()
      })
    }
    throw new ApiError(response.status, message, details)
  }

  return parsed.data as T
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const url = new URL(`${apiBaseUrl()}${path}`, 'http://flowdesk.local')
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === '') continue
    url.searchParams.set(key, String(value))
  }
  return `${apiBaseUrl()}${url.pathname}${url.search}`
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}
