import { describe, expect, it } from 'vitest'
import { permissionScopes } from '@/features/keys/scopes'

describe('api key scopes', () => {
  it('lists each known permission code once', () => {
    expect(new Set(permissionScopes).size).toBe(permissionScopes.length)
    expect(permissionScopes).toContain('api_keys.revoke')
    expect(permissionScopes).toContain('notifications.mark-all-as-read')
  })
})
