<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import { presentError } from '@/api/present-error'
import { useFormat } from '@/composables/useFormat'
import { listAudit, type AuditRow } from '@/features/desk/api'
import type { Pagination } from '@/features/tickets/model'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { formatDate } = useFormat()
const rows = ref<AuditRow[]>([])
const pagination = ref<Pagination | null>(null)
const error = ref('')

function asText(value: unknown) {
  if (value === null || value === undefined) return ''
  return JSON.stringify(value, null, 2)
}

async function load() {
  error.value = ''
  try {
    const result = await listAudit(Number(route.query.page) || 1)
    rows.value = result.auditLogs
    pagination.value = result.pagination
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

watch(() => route.query.page, () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader :title="t('nav.audit')" :description="t('desk.auditLead')" />
    <ErrorState v-if="error" :title="error" @retry="load" />
    <EmptyState v-else-if="rows.length === 0" :title="t('desk.empty')" description="" />
    <div v-else>
      <details v-for="row in rows" :key="row.id">
        <summary>{{ row.action }} · {{ row.entityType }} · {{ formatDate(row.createdAt) }}</summary>
        <pre v-if="asText(row.oldValues)">{{ asText(row.oldValues) }}</pre>
        <pre v-if="asText(row.newValues)">{{ asText(row.newValues) }}</pre>
      </details>
    </div>
    <PaginationBar
      v-if="pagination"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      @change="router.push({ name: 'audit', query: { page: $event } })"
    />
  </div>
</template>

<style scoped>
details { border-bottom: 1px solid var(--line); padding: 0.7rem 0; }
summary { cursor: pointer; }
pre { white-space: pre-wrap; font-family: var(--sans); }
</style>
