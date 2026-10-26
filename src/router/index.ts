import { createRouter, createWebHistory } from 'vue-router'
import { i18n } from '@/i18n'
import { useSessionStore } from '@/stores/session'
import { useAccessStore } from '@/stores/access'
import { probeTargets, type AccessSection } from '@/app/access'
import { ApiError } from '@/api/http'
import AuthLayout from '@/layouts/AuthLayout.vue'
import AppShell from '@/layouts/AppShell.vue'
import LoginPage from '@/features/auth/LoginPage.vue'
import HomePage from '@/features/home/HomePage.vue'
import TicketListPage from '@/features/tickets/TicketListPage.vue'
import TicketFormPage from '@/features/tickets/TicketFormPage.vue'
import TicketDetailPage from '@/features/tickets/TicketDetailPage.vue'
import NotFoundPage from '@/features/not-found/NotFoundPage.vue'
import ForbiddenPage from '@/features/auth/ForbiddenPage.vue'
import CustomerListPage from '@/features/customers/CustomerListPage.vue'
import CustomerDetailPage from '@/features/customers/CustomerDetailPage.vue'
import ProjectListPage from '@/features/projects/ProjectListPage.vue'
import ProjectDetailPage from '@/features/projects/ProjectDetailPage.vue'
import UserListPage from '@/features/users/UserListPage.vue'
import UserDetailPage from '@/features/users/UserDetailPage.vue'
import CategoryListPage from '@/features/categories/CategoryListPage.vue'
import SlaListPage from '@/features/sla/SlaListPage.vue'
import CalendarPage from '@/features/sla/CalendarPage.vue'
import NotificationListPage from '@/features/notifications/NotificationListPage.vue'
import WorkflowListPage from '@/features/workflows/WorkflowListPage.vue'
import WorkflowDetailPage from '@/features/workflows/WorkflowDetailPage.vue'
import AuditPage from '@/features/audit/AuditPage.vue'
import ReportPage from '@/features/reports/ReportPage.vue'
import ApiKeyPage from '@/features/keys/ApiKeyPage.vue'
import ProfilePage from '@/features/profile/ProfilePage.vue'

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
        { path: 'tickets', name: 'tickets', component: TicketListPage, meta: { titleKey: 'nav.tickets', section: 'tickets' } },
        { path: 'tickets/new', name: 'ticket-create', component: TicketFormPage, meta: { titleKey: 'home.newTicket', section: 'tickets' } },
        { path: 'tickets/:id', name: 'ticket-detail', component: TicketDetailPage, meta: { titleKey: 'nav.tickets', section: 'tickets' } },
        { path: 'customers', name: 'customers', component: CustomerListPage, meta: { titleKey: 'nav.customers', section: 'customers' } },
        { path: 'customers/:id', name: 'customer-detail', component: CustomerDetailPage, meta: { titleKey: 'nav.customers', section: 'customers' } },
        { path: 'projects', name: 'projects', component: ProjectListPage, meta: { titleKey: 'nav.projects', section: 'projects' } },
        { path: 'projects/:id', name: 'project-detail', component: ProjectDetailPage, meta: { titleKey: 'nav.projects', section: 'projects' } },
        { path: 'users', name: 'users', component: UserListPage, meta: { titleKey: 'nav.users', section: 'users' } },
        { path: 'users/:id', name: 'user-detail', component: UserDetailPage, meta: { titleKey: 'nav.users', section: 'users' } },
        { path: 'categories', name: 'categories', component: CategoryListPage, meta: { titleKey: 'nav.categories', section: 'categories' } },
        { path: 'sla', name: 'sla', component: SlaListPage, meta: { titleKey: 'nav.sla', section: 'sla' } },
        { path: 'sla/calendars/:id', name: 'calendar-detail', component: CalendarPage, meta: { titleKey: 'nav.sla', section: 'sla' } },
        { path: 'notifications', name: 'notifications', component: NotificationListPage, meta: { titleKey: 'nav.notifications', section: 'notifications' } },
        { path: 'workflows', name: 'workflows', component: WorkflowListPage, meta: { titleKey: 'nav.workflows', section: 'workflows' } },
        { path: 'workflows/:id', name: 'workflow-detail', component: WorkflowDetailPage, meta: { titleKey: 'nav.workflows', section: 'workflows' } },
        { path: 'reports', name: 'reports', component: ReportPage, meta: { titleKey: 'nav.reports', section: 'reports' } },
        { path: 'audit', name: 'audit', component: AuditPage, meta: { titleKey: 'nav.audit', section: 'audit' } },
        { path: 'api-keys', name: 'apiKeys', component: ApiKeyPage, meta: { titleKey: 'nav.apiKeys', section: 'apiKeys' } },
        { path: 'profile', name: 'profile', component: ProfilePage, meta: { titleKey: 'auth.profile' } },
        { path: 'forbidden', name: 'forbidden', component: ForbiddenPage, meta: { titleKey: 'forbidden.title' } },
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

router.beforeEach(async (to) => {
  const session = useSessionStore()
  const access = useAccessStore()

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

  if (to.meta.requiresAuth && session.isAuthenticated && !session.user) {
    try {
      await session.restore()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return { name: 'login', query: { reason: 'expired', redirect: to.fullPath } }
      }
    }
  }

  if (to.meta.requiresAuth && session.isAuthenticated && !access.ready) {
    await access.load()
  }

  if (to.meta.requiresAuth && !session.isAuthenticated) {
    return { name: 'login', query: { reason: 'expired', redirect: to.fullPath } }
  }

  if (to.meta.requiresAuth && isBlocked(to.meta.section, access)) {
    return { name: 'forbidden' }
  }

  return true
})

function isBlocked(
  section: unknown,
  access: ReturnType<typeof useAccessStore>,
) {
  if (section === 'sla') return access.ready && !access.canSeeSla()
  if (typeof section === 'string' && section in probeTargets) {
    return access.isForbidden(section as AccessSection)
  }
  return false
}

router.afterEach((to) => {
  const titleKey = to.meta.titleKey
  const section = typeof titleKey === 'string' ? i18n.global.t(titleKey) : 'FlowDesk'
  document.title = `${section} · FlowDesk`
})
