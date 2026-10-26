import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { apiRequest } from '@/api/client'
import {
  clearStoredSession,
  readStoredSession,
  writeStoredSession,
} from '@/api/session-vault'
import { resetClientState } from '@/stores/reset'

export type AuthUser = {
  id: string
  organizationId: string
  name: string
  email: string
}

type LoginResponse = {
  token: string
  expiresAt: string
  user: {
    id: string
    name: string
    email: string
  }
}

type MeResponse = {
  user: AuthUser
}

export const useSessionStore = defineStore('session', () => {
  const stored = readStoredSession()
  const token = ref<string | null>(stored?.token ?? null)
  const expiresAt = ref<string | null>(stored?.expiresAt ?? null)
  const user = ref<AuthUser | null>(null)
  const expired = ref(false)
  const restoring = ref(false)

  const isAuthenticated = computed(() => token.value !== null)

  function wipe(markExpired: boolean) {
    token.value = null
    expiresAt.value = null
    user.value = null
    clearStoredSession()
    expired.value = markExpired
    resetClientState()
  }

  async function login(email: string, password: string, organizationSlug: string) {
    wipe(false)
    const data = await apiRequest<LoginResponse>('/auth/login', {
      auth: false,
      body: { email, password, organizationSlug },
    })
    token.value = data.token
    expiresAt.value = data.expiresAt
    writeStoredSession({ token: data.token, expiresAt: data.expiresAt })
    await restore()
  }

  async function restore() {
    if (!token.value) return
    restoring.value = true
    try {
      const data = await apiRequest<MeResponse>('/auth/me')
      user.value = data.user
      expired.value = false
    } finally {
      restoring.value = false
    }
  }

  async function logout() {
    await apiRequest('/auth/logout', { method: 'POST' })
    wipe(false)
  }

  function markExpired() {
    if (expired.value && !token.value) return
    wipe(true)
  }

  return {
    token,
    expiresAt,
    user,
    expired,
    restoring,
    isAuthenticated,
    login,
    restore,
    logout,
    markExpired,
    wipe,
  }
})
