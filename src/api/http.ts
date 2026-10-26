export class ApiError extends Error {
  readonly status: number
  readonly serverMessage?: string
  readonly details?: unknown

  constructor(status: number, serverMessage?: string, details?: unknown) {
    super(serverMessage && serverMessage.length > 0 ? serverMessage : 'Request failed')
    this.name = 'ApiError'
    this.status = status
    this.serverMessage = serverMessage
    this.details = details
  }
}

export type ParsedBody =
  | { ok: true; data: unknown }
  | { ok: false; message?: string; details?: unknown }

export function parseBody(body: unknown): ParsedBody {
  if (!body || typeof body !== 'object' || Array.isArray(body) || !('success' in body)) {
    return { ok: true, data: body }
  }

  const record = body as {
    success?: unknown
    data?: unknown
    error?: unknown
  }

  if (record.success === false) {
    const error = record.error
    const message =
      error && typeof error === 'object' && 'message' in error && typeof error.message === 'string'
        ? error.message
        : undefined
    const details =
      error && typeof error === 'object' && 'details' in error ? error.details : undefined
    return { ok: false, message, details }
  }

  if (record.success === true && 'data' in record) {
    return { ok: true, data: record.data }
  }

  return { ok: true, data: body }
}

let unauthorizedLocked = false

export function tripUnauthorized(action: () => void) {
  if (unauthorizedLocked) return false
  unauthorizedLocked = true
  action()
  return true
}

export function releaseUnauthorized() {
  unauthorizedLocked = false
}

export function isUnauthorizedLocked() {
  return unauthorizedLocked
}
