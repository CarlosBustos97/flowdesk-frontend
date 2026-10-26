import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest, setUnauthorizedHandler } from '@/api/client'
import { parseBody, releaseUnauthorized } from '@/api/http'
import { clearStoredSession, readStoredSession, writeStoredSession } from '@/api/session-vault'

describe('cuerpo de la respuesta', () => {
  it('desenvuelve data cuando success es true', () => {
    expect(parseBody({ success: true, data: { tickets: [] } })).toEqual({
      ok: true,
      data: { tickets: [] },
    })
  })

  it('conserva el listado de adjuntos, que no trae success', () => {
    const body = { data: [{ id: 'a' }], pagination: { page: 1, limit: 20, total: 1, totalPages: 1 } }
    expect(parseBody(body)).toEqual({ ok: true, data: body })
  })

  it('conserva un array de festivos', () => {
    const holidays = [{ id: 'h1', date: '2026-01-01' }]
    expect(parseBody(holidays)).toEqual({ ok: true, data: holidays })
  })

  it('lee el error controlado', () => {
    expect(parseBody({ success: false, error: { message: 'Invalid credentials', details: [] } })).toEqual({
      ok: false,
      message: 'Invalid credentials',
      details: [],
    })
  })
})

describe('sesión HTTP', () => {
  afterEach(() => {
    releaseUnauthorized()
    clearStoredSession()
    vi.unstubAllGlobals()
    setUnauthorizedHandler(() => {})
  })

  it('un 401 cierra la sesión una sola vez', async () => {
    writeStoredSession({ token: 'abc', expiresAt: '2026-10-27T00:00:00.000Z' })
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse(401, { success: false, error: { message: 'Invalid or expired session' } })),
    )

    await expect(apiRequest('/tickets')).rejects.toMatchObject({ status: 401 })
    await expect(apiRequest('/users')).rejects.toMatchObject({ status: 401 })

    expect(handler).toHaveBeenCalledTimes(1)
    expect(readStoredSession()).toBeNull()
  })

  it('un 403 no borra el token', async () => {
    writeStoredSession({ token: 'abc', expiresAt: '2026-10-27T00:00:00.000Z' })
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse(403, { success: false, error: { message: 'Insufficient permissions' } })),
    )

    await expect(apiRequest('/users')).rejects.toMatchObject({ status: 403, serverMessage: 'Insufficient permissions' })
    expect(handler).not.toHaveBeenCalled()
    expect(readStoredSession()?.token).toBe('abc')
  })

  it('un HTML con 200 no se toma como datos', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse(200, { ignored: true }, 'text/html')),
    )

    await expect(apiRequest('/ticket-categories')).rejects.toMatchObject({
      serverMessage: 'Unexpected HTML response',
    })
  })

  it('el login fallido no dispara el cierre de sesión', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse(401, { success: false, error: { message: 'Invalid credentials' } })),
    )

    await expect(
      apiRequest('/auth/login', {
        auth: false,
        body: { email: 'a@b.co', password: 'secret123', organizationSlug: 'acme' },
      }),
    ).rejects.toMatchObject({ status: 401, serverMessage: 'Invalid credentials' })
    expect(handler).not.toHaveBeenCalled()
  })
})

function jsonResponse(status: number, body: unknown, contentType = 'application/json') {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name: string) => (name.toLowerCase() === 'content-type' ? contentType : null) },
    text: async () => JSON.stringify(body),
  }
}
