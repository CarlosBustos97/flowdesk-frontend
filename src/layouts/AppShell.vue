<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, type Component } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import {
  Bell,
  Building2,
  ChartColumn,
  FolderKanban,
  House,
  KeyRound,
  Menu,
  ScrollText,
  Tags,
  Ticket,
  Timer,
  Users,
  Workflow,
  X,
} from 'lucide-vue-next'
import LanguageSwitch from '@/components/ui/LanguageSwitch.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import { navEntries, navGroupOrder, type AppRouteName } from '@/app/navigation'
import { presentError } from '@/api/present-error'
import { useSessionStore } from '@/stores/session'
import { useAccessStore } from '@/stores/access'
import { useInboxStore } from '@/stores/inbox'
import { useI18n } from 'vue-i18n'

const session = useSessionStore()
const access = useAccessStore()
const inbox = useInboxStore()
const router = useRouter()
const { t } = useI18n()

const menuOpen = ref(false)
const accountOpen = ref(false)
const confirmLogout = ref(false)
const booted = ref(false)
const bootError = ref('')
const search = ref('')

const icons: Record<AppRouteName, Component> = {
  login: House,
  home: House,
  tickets: Ticket,
  customers: Building2,
  projects: FolderKanban,
  users: Users,
  categories: Tags,
  sla: Timer,
  workflows: Workflow,
  reports: ChartColumn,
  audit: ScrollText,
  apiKeys: KeyRound,
  notifications: Bell,
  profile: House,
  notFound: House,
}

const sectionOf: Partial<Record<AppRouteName, string>> = {
  tickets: 'tickets',
  customers: 'customers',
  projects: 'projects',
  users: 'users',
  categories: 'categories',
  sla: 'sla',
  workflows: 'workflows',
  reports: 'reports',
  audit: 'audit',
  apiKeys: 'apiKeys',
  notifications: 'notifications',
}

const groups = computed(() =>
  navGroupOrder
    .map((group) => ({
      group,
      items: navEntries.filter((entry) => entry.group === group && canSee(entry.name)),
    }))
    .filter((group) => group.items.length > 0),
)

function canSee(name: AppRouteName) {
  if (!access.ready) return name === 'home'
  const section = sectionOf[name]
  if (!section) return true
  if (section === 'sla') return access.canSeeSla()
  return access.sections[section as keyof typeof access.sections] !== 'forbidden'
}

async function boot() {
  bootError.value = ''
  try {
    if (!session.user) await session.restore()
    booted.value = true
  } catch (error) {
    booted.value = true
    if (session.token) {
      const presented = presentError(error, t)
      bootError.value = presented.summary
    }
  }
}

async function pollInbox() {
  if (access.sections.notifications !== 'allowed') return
  try {
    await inbox.refresh()
  } catch {
    inbox.count = null
  }
}

let inboxTimer: number | undefined

onMounted(() => {
  void boot()
  void pollInbox()
  inboxTimer = window.setInterval(() => void pollInbox(), 60_000)
})

onUnmounted(() => {
  if (inboxTimer) window.clearInterval(inboxTimer)
})

function closeMenu() {
  menuOpen.value = false
}

async function submitSearch() {
  const term = search.value.trim()
  await router.push({ name: 'tickets', query: term ? { search: term } : {} })
  closeMenu()
}

async function confirmAndLogout() {
  try {
    await session.logout()
    await router.push({ name: 'login' })
  } catch (error) {
    const presented = presentError(error, t)
    bootError.value = presented.server ? `${presented.summary} ${presented.server}` : presented.summary
  }
}
</script>

<template>
  <div class="shell">
    <a class="skip-link" href="#contenido">{{ t('common.skip') }}</a>
    <div v-if="menuOpen" class="overlay" @click="closeMenu" />
    <aside class="sidebar" :class="{ 'is-open': menuOpen }">
      <div class="brand">
        <p class="kicker">{{ t('app.kicker') }}</p>
        <RouterLink class="wordmark" :to="{ name: 'home' }" @click="closeMenu">FlowDesk</RouterLink>
      </div>
      <nav :aria-label="t('nav.primary')">
        <section v-for="group in groups" :key="group.group" class="nav-group">
          <h2>{{ t(`nav.${group.group}`) }}</h2>
          <RouterLink
            v-for="item in group.items"
            :key="item.name"
            :to="{ name: item.name }"
            class="nav-link"
            @click="closeMenu"
          >
            <component :is="icons[item.name]" :size="16" aria-hidden="true" />
            <span>{{ t(`nav.${item.name}`) }}</span>
          </RouterLink>
        </section>
      </nav>
      <div class="sidebar-lang">
        <LanguageSwitch />
      </div>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <AppButton class="menu-button" :aria-label="menuOpen ? t('nav.closeMenu') : t('nav.openMenu')" @click="menuOpen = !menuOpen">
          <Menu v-if="!menuOpen" :size="18" aria-hidden="true" />
          <X v-else :size="18" aria-hidden="true" />
        </AppButton>
        <form v-if="canSee('tickets')" class="search" role="search" @submit.prevent="submitSearch">
          <label class="sr-only" for="desk-search">{{ t('common.searchLabel') }}</label>
          <input id="desk-search" v-model="search" type="search" :placeholder="t('common.search')" />
        </form>
        <RouterLink
          v-if="access.sections.notifications === 'allowed' && inbox.count !== null"
          class="inbox"
          :to="{ name: 'notifications' }"
        >
          {{ t('desk.unreadCount', { count: inbox.count }) }}
        </RouterLink>
        <LanguageSwitch class="top-lang" />
        <div class="account">
          <AppButton :aria-expanded="accountOpen" aria-haspopup="true" @click="accountOpen = !accountOpen">
            {{ session.user?.name ?? t('common.menu') }}
          </AppButton>
          <div v-if="accountOpen" class="account-menu">
            <p class="muted">{{ session.user?.email }}</p>
            <RouterLink :to="{ name: 'profile' }" @click="accountOpen = false">{{ t('auth.profile') }}</RouterLink>
            <AppButton variant="text" @click="confirmLogout = true">{{ t('auth.logout') }}</AppButton>
          </div>
        </div>
      </header>
      <main id="contenido">
        <p v-if="access.loading" class="page muted">{{ t('access.checking') }}</p>
        <div v-if="access.hasProbeError" class="probe-banner">
          <p>{{ t('access.failed') }}</p>
          <AppButton variant="quiet" @click="access.load()">{{ t('access.retry') }}</AppButton>
        </div>
        <p v-if="!booted" class="page muted">{{ t('common.loading') }}</p>
        <div v-else-if="bootError" class="page">
          <ErrorState :title="bootError" @retry="boot" />
        </div>
        <RouterView v-else />
      </main>
    </div>
    <ConfirmDialog
      v-model:open="confirmLogout"
      :title="t('auth.logoutTitle')"
      :body="t('auth.logoutBody')"
      @confirm="confirmAndLogout"
    />
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: var(--sidebar) 1fr;
}

.sidebar {
  border-right: 1px solid var(--line);
  background: var(--paper-deep);
  padding: 1.25rem 1rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-height: 100vh;
}

.wordmark {
  display: block;
  margin-top: 0.2rem;
  color: var(--ink);
  text-decoration: none;
  font-family: var(--serif);
  font-size: 2rem;
  line-height: 1;
}

.nav-group h2 {
  margin: 0.85rem 0 0.25rem;
  font-family: var(--sans);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  font-weight: 600;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.35rem;
  color: var(--ink);
  text-decoration: none;
  border-left: 2px solid transparent;
}

.nav-link.router-link-active {
  border-left-color: var(--olive);
  color: var(--olive-ink);
}

.sidebar-lang {
  margin-top: auto;
  display: none;
}

.workspace {
  min-width: 0;
}

.topbar {
  min-height: var(--topbar);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid var(--line);
  background: var(--paper);
  position: sticky;
  top: 0;
  z-index: 5;
}

.search {
  flex: 1;
  max-width: 24rem;
}

.search input {
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: transparent;
  min-height: 2.5rem;
  padding: 0.35rem 0.1rem;
}

.account {
  position: relative;
  margin-left: auto;
}

.account-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 0.35rem);
  background: var(--ivory);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 0.75rem;
  min-width: 14rem;
  display: grid;
  gap: 0.35rem;
}

.probe-banner {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  margin: 1rem 1.25rem 0;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--ivory);
}

.menu-button {
  display: none;
}

.overlay {
  display: none;
}

@media (max-width: 800px) {
  .shell {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: fixed;
    z-index: 16;
    inset: 0 auto 0 0;
    width: min(18rem, 88vw);
    transform: translateX(-105%);
    transition: transform 160ms ease;
  }

  .sidebar.is-open {
    transform: none;
  }

  .overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(41, 43, 37, 0.28);
    z-index: 14;
  }

  .menu-button {
    display: inline-flex;
  }

  .top-lang {
    display: none;
  }

  .sidebar-lang {
    display: block;
  }

  .search {
    max-width: none;
  }
}
</style>
