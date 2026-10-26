import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from '@/App.vue'
import { setUnauthorizedHandler } from '@/api/client'
import { i18n, syncDocumentLang } from '@/i18n'
import { router } from '@/router'
import { useSessionStore } from '@/stores/session'
import { useAccessStore } from '@/stores/access'
import { useInboxStore } from '@/stores/inbox'
import { useToastStore } from '@/stores/toasts'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-ext-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-ext-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-ext-600.css'
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/dm-serif-display/latin-ext-400.css'
import '@/styles/global.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)
app.use(i18n)

const session = useSessionStore()
useAccessStore()
useInboxStore()
useToastStore()

setUnauthorizedHandler(() => {
  session.markExpired()
  if (router.currentRoute.value.name !== 'login') {
    void router.replace({
      name: 'login',
      query: { reason: 'expired', redirect: router.currentRoute.value.fullPath },
    })
  }
})

syncDocumentLang()

void router.isReady().then(() => {
  app.mount('#app')
})
