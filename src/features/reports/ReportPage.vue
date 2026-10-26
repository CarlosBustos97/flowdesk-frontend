<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import { presentError } from '@/api/present-error'
import { useFormat } from '@/composables/useFormat'
import { ticketReport } from '@/features/tickets/api'
import type { TicketSummary } from '@/features/tickets/model'

const { t } = useI18n()
const { formatNumber } = useFormat()
const summary = ref<TicketSummary | null>(null)
const error = ref('')

async function load() {
  error.value = ''
  summary.value = null
  try {
    summary.value = await ticketReport()
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

onMounted(() => void load())
</script>

<template>
  <div class="page">
    <PageHeader :title="t('nav.reports')" :description="t('desk.reportsLead')" />
    <ErrorState v-if="error" :title="error" @retry="load" />
    <template v-else-if="summary">
      <p class="muted">{{ t('home.closedNote') }}</p>
      <ul>
        <li><span>{{ t('home.open') }}</span><strong>{{ formatNumber(summary.byStatus.OPEN) }}</strong></li>
        <li><span>{{ t('home.progress') }}</span><strong>{{ formatNumber(summary.byStatus.IN_PROGRESS) }}</strong></li>
        <li><span>{{ t('home.waitingCustomer') }}</span><strong>{{ formatNumber(summary.byStatus.WAITING_CUSTOMER) }}</strong></li>
        <li><span>{{ t('home.resolved') }}</span><strong>{{ formatNumber(summary.byStatus.RESOLVED) }}</strong></li>
        <li><span>{{ t('home.atRisk') }}</span><strong>{{ formatNumber(summary.resolutionSla.AT_RISK) }}</strong></li>
        <li><span>{{ t('home.breached') }}</span><strong>{{ formatNumber(summary.resolutionSla.BREACHED) }}</strong></li>
        <li><span>{{ t('home.low') }}</span><strong>{{ formatNumber(summary.byPriority.LOW) }}</strong></li>
        <li><span>{{ t('home.medium') }}</span><strong>{{ formatNumber(summary.byPriority.MEDIUM) }}</strong></li>
        <li><span>{{ t('home.high') }}</span><strong>{{ formatNumber(summary.byPriority.HIGH) }}</strong></li>
        <li><span>{{ t('home.urgent') }}</span><strong>{{ formatNumber(summary.byPriority.URGENT) }}</strong></li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; max-width: 36rem; }
li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.7rem 0; border-bottom: 1px solid var(--line); }
strong { font-family: var(--serif); font-size: 1.6rem; font-weight: 400; }
</style>
