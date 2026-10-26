const SESSION_KEY = 'flowdesk.session'

export type StoredSession = {
  token: string
  expiresAt: string
}

type StorageLike = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function memoryStorage(): StorageLike {
  const values = new Map<string, string>()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    },
    removeItem: (key) => {
      values.delete(key)
    },
  }
}

function browserSession(): StorageLike {
  if (typeof sessionStorage === 'undefined') return memoryStorage()
  return sessionStorage
}

const storage = browserSession()

export function readStoredSession(): StoredSession | null {
  const raw = storage.getItem(SESSION_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Partial<StoredSession>
    if (typeof parsed.token !== 'string' || parsed.token.length === 0) return null
    if (typeof parsed.expiresAt !== 'string') return null
    return { token: parsed.token, expiresAt: parsed.expiresAt }
  } catch {
    storage.removeItem(SESSION_KEY)
    return null
  }
}

export function writeStoredSession(session: StoredSession) {
  storage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearStoredSession() {
  storage.removeItem(SESSION_KEY)
}
