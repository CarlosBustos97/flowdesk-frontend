import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/http'
import { classifyProbeError } from '@/app/access'

describe('sonda de secciones', () => {
  it('solo un 403 significa falta de permiso', () => {
    expect(classifyProbeError(new ApiError(403, 'Insufficient permissions'))).toBe('forbidden')
  })

  it('un 401 es sesión caducada, no falta de permiso', () => {
    expect(classifyProbeError(new ApiError(401, 'Invalid or expired session'))).toBe('expired')
  })

  it('un 500 o un fallo de red no ocultan la sección', () => {
    expect(classifyProbeError(new ApiError(500, 'Internal server error'))).toBe('error')
    expect(classifyProbeError(new ApiError(0))).toBe('error')
    expect(classifyProbeError(new TypeError('Failed to fetch'))).toBe('error')
  })
})
