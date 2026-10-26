import { describe, expect, it } from 'vitest'
import { collectKeys, detectLocale, messages, readKey } from '@/i18n/catalog'

describe('catálogos de idioma', () => {
  const spanish = collectKeys(messages.es).sort()

  it('inglés y catalán repiten cada clave del español', () => {
    expect(collectKeys(messages.en).sort()).toEqual(spanish)
    expect(collectKeys(messages.ca).sort()).toEqual(spanish)
  })

  it('cada clave tiene un texto', () => {
    for (const catalog of Object.values(messages)) {
      for (const key of spanish) {
        const value = readKey(catalog, key)
        expect(typeof value).toBe('string')
        expect((value as string).trim().length).toBeGreaterThan(0)
      }
    }
  })
})

describe('idioma inicial', () => {
  it('usa el idioma del navegador si no hay preferencia', () => {
    expect(detectLocale(['ca-ES', 'es'])).toBe('ca')
    expect(detectLocale(['fr-FR'])).toBe('es')
    expect(detectLocale(['en-GB'])).toBe('en')
  })
})
