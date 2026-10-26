import { createI18n } from 'vue-i18n'
import { detectLocale, messages, rememberLocale, type Locale } from '@/i18n/catalog'

export const i18n = createI18n({
  legacy: false,
  locale: detectLocale(),
  fallbackLocale: 'es',
  messages,
  missing: (locale, key) => {
    const problem = `Missing translation: ${locale} ${key}`
    if (import.meta.env.DEV || import.meta.env.MODE === 'test') {
      console.error(problem)
    }
    if (import.meta.env.MODE === 'test') {
      throw new Error(problem)
    }
    return key
  },
})

export function setLocale(locale: Locale) {
  i18n.global.locale.value = locale
  rememberLocale(locale)
  document.documentElement.lang = locale
}

export function syncDocumentLang() {
  document.documentElement.lang = i18n.global.locale.value
}
