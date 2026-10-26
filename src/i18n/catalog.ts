import es from '@/locales/es.json'
import en from '@/locales/en.json'
import ca from '@/locales/ca.json'

export const LOCALES = ['es', 'en', 'ca'] as const
export type Locale = (typeof LOCALES)[number]

const LOCALE_KEY = 'flowdesk.locale'

export function isLocale(value: string | null | undefined): value is Locale {
  return LOCALES.includes(value as Locale)
}

export function readSavedLocale(): Locale | null {
  if (typeof localStorage === 'undefined') return null
  const saved = localStorage.getItem(LOCALE_KEY)
  return isLocale(saved) ? saved : null
}

export function detectLocale(languages: readonly string[] = navigatorLanguages()): Locale {
  const saved = readSavedLocale()
  if (saved) return saved

  for (const language of languages) {
    const base = language.toLowerCase().split('-')[0]
    if (isLocale(base)) return base
  }

  return 'es'
}

export function rememberLocale(locale: Locale) {
  localStorage.setItem(LOCALE_KEY, locale)
}

function navigatorLanguages(): string[] {
  if (typeof navigator === 'undefined') return []
  if (navigator.languages?.length) return [...navigator.languages]
  return navigator.language ? [navigator.language] : []
}

export const messages = { es, en, ca }

export function collectKeys(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return prefix ? [prefix] : []
  }

  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.length === 0) return prefix ? [prefix] : []

  return entries.flatMap(([key, child]) =>
    collectKeys(child, prefix ? `${prefix}.${key}` : key),
  )
}

export function readKey(catalog: unknown, key: string): unknown {
  return key.split('.').reduce<unknown>((node, part) => {
    if (!node || typeof node !== 'object') return undefined
    return (node as Record<string, unknown>)[part]
  }, catalog)
}
