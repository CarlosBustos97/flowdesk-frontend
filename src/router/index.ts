import { createRouter, createWebHistory } from 'vue-router'
import { i18n } from '@/i18n'
import { useSessionStore } from '@/stores/session'
import AuthLayout from '@/layouts/AuthLayout.vue'
import AppShell from '@/layouts/AppShell.vue'
import LoginPage from '@/features/auth/LoginPage.vue'
import HomePage from '@/features/home/HomePage.vue'
import PendingPage from '@/features/pending/PendingPage.vue'
import NotFoundPage from '@/features/not-found/NotFoundPage.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      component: AuthLayout,
      children: [
        {
          path: '',
          name: 'login',
          component: LoginPage,
          meta: { titleKey: 'auth.loginTitle' },
        },
      ],
    },
    {
      path: '/',
      component: AppShell,
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'home', component: HomePage, meta: { titleKey: 'home.title' } },
        { path: 'tickets', name: 'tickets', component: PendingPage, meta: { titleKey: 'nav.tickets' } },
        { path: 'customers', name: 'customers', component: PendingPage, meta: { titleKey: 'nav.customers' } },
        { path: 'projects', name: 'projects', component: PendingPage, meta: { titleKey: 'nav.projects' } },
        { path: 'users', name: 'users', component: PendingPage, meta: { titleKey: 'nav.users' } },
        { path: 'categories', name: 'categories', component: PendingPage, meta: { titleKey: 'nav.categories' } },
        { path: 'sla', name: 'sla', component: PendingPage, meta: { titleKey: 'nav.sla' } },
        { path: 'workflows', name: 'workflows', component: PendingPage, meta: { titleKey: 'nav.workflows' } },
        { path: 'reports', name: 'reports', component: PendingPage, meta: { titleKey: 'nav.reports' } },
        { path: 'audit', name: 'audit', component: PendingPage, meta: { titleKey: 'nav.audit' } },
        { path: 'api-keys', name: 'apiKeys', component: PendingPage, meta: { titleKey: 'nav.apiKeys' } },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'notFound',
      component: NotFoundPage,
      meta: { titleKey: 'notFound.title' },
    },
  ],
})

router.beforeEach((to) => {
  const session = useSessionStore()
  if (to.meta.requiresAuth && !session.isAuthenticated) {
    return {
      name: 'login',
      query: {
        redirect: to.fullPath,
        ...(session.expired ? { reason: 'expired' } : {}),
      },
    }
  }
  if (to.name === 'login' && session.isAuthenticated) return { name: 'home' }
  return true
})

router.afterEach((to) => {
  const titleKey = to.meta.titleKey
  const section = typeof titleKey === 'string' ? i18n.global.t(titleKey) : 'FlowDesk'
  document.title = `${section} · FlowDesk`
})
