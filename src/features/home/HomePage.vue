<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import { presentError } from '@/api/present-error'
import { apiRequest } from '@/api/client'
import { useFormat } from '@/composables/useFormat'
import { useSessionStore } from '@/stores/session'
import { useAccessStore } from '@/stores/access'
import { listTickets, ticketReport } from '@/features/tickets/api'
import type { TicketSummary } from '@/features/tickets/model'

const { t } = useI18n()
const session = useSessionStore()
const access = useAccessStore()
const { formatDate, formatNumber } = useFormat()

const summary = ref<TicketSummary | null>(null)
const assigned = ref<number | null>(null)
const fromLists = ref(false)
const error = ref('')
const recent = ref<Array<{ id: string; title: string; when: string }>>([])

async function load() {
  error.value = ''
  summary.value = null
  assigned.value = null
  fromLists.value = false
  recent.value = []
  try {
    if (access.sections.reports === 'allowed') {
      summary.value = await ticketReport()
    } else if (access.sections.tickets !== 'forbidden') {
      fromLists.value = true
      const [open, progress, waiting, resolved, mine] = await Promise.all([
        listTickets({ status: 'OPEN', limit: 1 }),
        listTickets({ status: 'IN_PROGRESS', limit: 1 }),
        listTickets({ status: 'WAITING_CUSTOMER', limit: 1 }),
        listTickets({ status: 'RESOLVED', limit: 1 }),
        session.user
          ? listTickets({ assignedToId: session.user.id, limit: 1 })
          : Promise.resolve(null),
      ])
      summary.value = {
        byStatus: {
          OPEN: open.pagination.total,
          IN_PROGRESS: progress.pagination.total,
          WAITING_CUSTOMER: waiting.pagination.total,
          RESOLVED: resolved.pagination.total,
        },
        byPriority: { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 },
        resolutionSla: { AT_RISK: 0, BREACHED: 0 },
      }
      assigned.value = mine?.pagination.total ?? null
    }

    if (access.sections.reports === 'allowed' && session.user && access.sections.tickets !== 'forbidden') {
      const mine = await listTickets({ assignedToId: session.user.id, limit: 1 })
      assigned.value = mine.pagination.total
    }

    if (access.sections.audit === 'allowed') {
      const data = await apiRequest<{
        auditLogs: Array<{ id: string; action: string; entityType: string; createdAt: string }>
      }>('/audit-logs', { query: { limit: 5 } })
      recent.value = data.auditLogs.map((row) => ({
        id: row.id,
        title: `${row.action} · ${row.entityType}`,
        when: row.createdAt,
      }))
    } else if (access.sections.notifications === 'allowed') {
      const data = await apiRequest<{
        notifications: Array<{ id: string; title: string; createdAt: string }>
      }>('/notifications', { query: { limit: 5 } })
      recent.value = data.notifications.map((row) => ({
        id: row.id,
        title: row.title,
        when: row.createdAt,
      }))
    }
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

onMounted(() => {
  void load()
})
</script>

<template>
  <div class="page">
    <PageHeader :title="t('home.title')" :description="session.user ? t('home.greeting', { name: session.user.name }) : t('home.description')">
      <RouterLink v-if="access.sections.tickets !== 'forbidden'" class="btn btn-primary" :to="{ name: 'ticket-create' }">
        {{ t('home.newTicket') }}
      </RouterLink>
    </PageHeader>
    <ErrorState v-if="error" :title="error" @retry="load" />
    <template v-else-if="summary">
      <p class="muted note">{{ fromLists ? t('home.countsNote') : t('home.closedNote') }}</p>
      <ul class="measures">
        <li><span>{{ t('home.open') }}</span><strong>{{ formatNumber(summary.byStatus.OPEN) }}</strong></li>
        <li><span>{{ t('home.progress') }}</span><strong>{{ formatNumber(summary.byStatus.IN_PROGRESS) }}</strong></li>
        <li><span>{{ t('home.waitingCustomer') }}</span><strong>{{ formatNumber(summary.byStatus.WAITING_CUSTOMER) }}</strong></li>
        <li><span>{{ t('home.resolved') }}</span><strong>{{ formatNumber(summary.byStatus.RESOLVED) }}</strong></li>
        <li v-if="!fromLists"><span>{{ t('home.atRisk') }}</span><strong>{{ formatNumber(summary.resolutionSla.AT_RISK) }}</strong></li>
        <li v-if="!fromLists"><span>{{ t('home.breached') }}</span><strong>{{ formatNumber(summary.resolutionSla.BREACHED) }}</strong></li>
        <li v-if="assigned !== null"><span>{{ t('home.assigned') }}</span><strong>{{ formatNumber(assigned) }}</strong></li>
      </ul>
      <section v-if="!fromLists" class="priority">
        <h2>{{ t('tickets.priority') }}</h2>
        <ul class="measures">
          <li><span>{{ t('home.low') }}</span><strong>{{ formatNumber(summary.byPriority.LOW) }}</strong></li>
          <li><span>{{ t('home.medium') }}</span><strong>{{ formatNumber(summary.byPriority.MEDIUM) }}</strong></li>
          <li><span>{{ t('home.high') }}</span><strong>{{ formatNumber(summary.byPriority.HIGH) }}</strong></li>
          <li><span>{{ t('home.urgent') }}</span><strong>{{ formatNumber(summary.byPriority.URGENT) }}</strong></li>
        </ul>
      </section>
    </template>
    <section class="recent">
      <h2>{{ t('home.recent') }}</h2>
      <p v-if="recent.length === 0" class="muted">{{ t('home.noRecent') }}</p>
      <ul v-else>
        <li v-for="item in recent" :key="item.id">
          <span>{{ item.title }}</span>
          <time>{{ formatDate(item.when) }}</time>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.note { margin-bottom: 0.8rem; }
.measures { list-style: none; margin: 0 0 1.5rem; padding: 0; max-width: 36rem; }
.measures li, .recent li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.7rem 0;
  border-bottom: 1px solid var(--line);
}
.measures strong { font-family: var(--serif); font-size: 1.6rem; font-weight: 400; }
h2 { font-size: 1.7rem; margin: 0 0 0.4rem; }
.recent ul { list-style: none; margin: 0; padding: 0; max-width: 40rem; }
.recent time { color: var(--muted); }
</style>
