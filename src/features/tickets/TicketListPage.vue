<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import { presentError } from '@/api/present-error'
import { useFormat } from '@/composables/useFormat'
import { listTickets } from '@/features/tickets/api'
import {
  priorities,
  priorityMark,
  statusMark,
  ticketStatuses,
  type Pagination,
  type Ticket,
} from '@/features/tickets/model'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { formatDate } = useFormat()

const tickets = ref<Ticket[]>([])
const pagination = ref<Pagination | null>(null)
const loading = ref(false)
const error = ref('')
const filtersOpen = ref(false)

const filters = ref({
  search: '',
  status: '',
  priority: '',
  page: 1,
})

function readQuery() {
  const query = route.query
  filters.value = {
    search: typeof query.search === 'string' ? query.search : '',
    status: typeof query.status === 'string' ? query.status : '',
    priority: typeof query.priority === 'string' ? query.priority : '',
    page: Number(query.page) || 1,
  }
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await listTickets({
      page: filters.value.page,
      limit: 20,
      search: filters.value.search || undefined,
      status: (filters.value.status || undefined) as Ticket['status'] | undefined,
      priority: (filters.value.priority || undefined) as Ticket['priority'] | undefined,
    })
    tickets.value = result.tickets
    pagination.value = result.pagination
  } catch (caught) {
    tickets.value = []
    error.value = presentError(caught, t).summary
  } finally {
    loading.value = false
  }
}

function apply() {
  void router.replace({
    name: 'tickets',
    query: {
      ...(filters.value.search ? { search: filters.value.search } : {}),
      ...(filters.value.status ? { status: filters.value.status } : {}),
      ...(filters.value.priority ? { priority: filters.value.priority } : {}),
    },
  })
  filtersOpen.value = false
}

function clearFilters() {
  filters.value.search = ''
  filters.value.status = ''
  filters.value.priority = ''
  apply()
}

function changePage(page: number) {
  void router.replace({ query: { ...route.query, page: String(page) } })
}

watch(
  () => route.query,
  () => {
    readQuery()
    void load()
  },
  { immediate: true },
)
</script>

<template>
  <div class="page">
    <PageHeader :title="t('nav.tickets')" :description="t('tickets.description')">
      <RouterLink class="btn btn-primary" :to="{ name: 'ticket-create' }">{{ t('home.newTicket') }}</RouterLink>
      <AppButton class="filter-toggle" @click="filtersOpen = !filtersOpen">{{ t('tickets.filters') }}</AppButton>
    </PageHeader>

    <form class="filters" :class="{ open: filtersOpen }" @submit.prevent="apply">
      <label>
        {{ t('common.search') }}
        <input v-model="filters.search" type="search" />
      </label>
      <label>
        {{ t('tickets.status') }}
        <select v-model="filters.status">
          <option value="">{{ t('tickets.all') }}</option>
          <option v-for="status in ticketStatuses" :key="status" :value="status">{{ t(`tickets.${status}`) }}</option>
        </select>
      </label>
      <label>
        {{ t('tickets.priority') }}
        <select v-model="filters.priority">
          <option value="">{{ t('tickets.all') }}</option>
          <option v-for="priority in priorities" :key="priority" :value="priority">{{ t(`tickets.${priority}`) }}</option>
        </select>
      </label>
      <div class="cluster">
        <AppButton type="submit" variant="primary">{{ t('tickets.apply') }}</AppButton>
        <AppButton type="button" @click="clearFilters">{{ t('tickets.clear') }}</AppButton>
      </div>
    </form>

    <p v-if="loading" class="muted">{{ t('common.loading') }}</p>
    <ErrorState v-else-if="error" :title="error" @retry="load" />
    <EmptyState v-else-if="tickets.length === 0" :title="t('tickets.empty')" description="" />
    <table v-else class="sheet-table">
      <thead>
        <tr>
          <th>{{ t('tickets.subject') }}</th>
          <th>{{ t('tickets.status') }}</th>
          <th>{{ t('tickets.priority') }}</th>
          <th>{{ t('tickets.customer') }}</th>
          <th>{{ t('tickets.assignee') }}</th>
          <th>{{ t('tickets.opened') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="ticket in tickets" :key="ticket.id">
          <td :data-label="t('tickets.subject')">
            <RouterLink :to="{ name: 'ticket-detail', params: { id: ticket.id } }">{{ ticket.subject }}</RouterLink>
          </td>
          <td :data-label="t('tickets.status')">
            <span class="mark" :class="statusMark(ticket.status)">{{ t(`tickets.${ticket.status}`) }}</span>
          </td>
          <td :data-label="t('tickets.priority')">
            <span class="mark" :class="priorityMark(ticket.priority)">{{ t(`tickets.${ticket.priority}`) }}</span>
          </td>
          <td :data-label="t('tickets.customer')">{{ ticket.customer?.name }}</td>
          <td :data-label="t('tickets.assignee')">{{ ticket.assignedTo?.name ?? t('tickets.unassigned') }}</td>
          <td :data-label="t('tickets.opened')">{{ formatDate(ticket.openedAt) }}</td>
        </tr>
      </tbody>
    </table>
    <PaginationBar
      v-if="pagination && pagination.totalPages > 1"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      @change="changePage"
    />
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 1.25rem;
  align-items: end;
}

.filters label {
  display: grid;
  gap: 0.3rem;
  font-size: 0.85rem;
}

.filters input,
.filters select {
  min-height: 2.75rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--ivory);
  padding: 0.4rem 0.6rem;
}

.filter-toggle {
  display: none;
}

@media (max-width: 800px) {
  .filters {
    display: none;
    grid-template-columns: 1fr;
    padding: 0.85rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--ivory);
  }

  .filters.open {
    display: grid;
  }

  .filter-toggle {
    display: inline-flex;
  }
}
</style>
