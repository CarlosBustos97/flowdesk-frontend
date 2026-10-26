import type { ComposerTranslation } from 'vue-i18n'
import { ApiError } from '@/api/http'

type Translate = ComposerTranslation

export function presentError(error: unknown, t: Translate, intent: 'login' | 'action' = 'action') {
  if (!(error instanceof ApiError)) {
    return { summary: t('errors.generic'), server: undefined as string | undefined }
  }

  if (error.status === 0) return { summary: t('errors.network'), server: undefined }
  if (error.serverMessage === 'Unexpected HTML response') {
    return { summary: t('errors.proxy'), server: undefined }
  }
  if (error.status >= 500 || error.serverMessage === 'Internal server error') {
    return { summary: t('errors.server'), server: undefined }
  }
  if (error.status === 401 && intent === 'login') {
    return { summary: error.serverMessage || t('auth.rejected'), server: undefined }
  }
  if (error.status === 401) return { summary: t('errors.session'), server: error.serverMessage }
  if (error.status === 403) return { summary: t('errors.forbidden'), server: error.serverMessage }
  if (error.serverMessage === 'Validation error') {
    return { summary: t('errors.validation'), server: error.serverMessage }
  }
  if (error.serverMessage) return { summary: error.serverMessage, server: undefined }
  return { summary: t('errors.generic'), server: undefined }
}
