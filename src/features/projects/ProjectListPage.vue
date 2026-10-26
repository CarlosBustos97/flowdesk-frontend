<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import { ApiError } from '@/api/http'
import { presentError } from '@/api/present-error'
import { useSessionStore } from '@/stores/session'
import { customerOptions, type Option } from '@/features/tickets/lookups'
import { priorities } from '@/features/tickets/model'
import { createProject, listProjects, type Project } from '@/features/admin/api'
import type { Pagination } from '@/features/tickets/model'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const rows = ref<Project[]>([])
const pagination = ref<Pagination | null>(null)
const customers = ref<Option[]>([])
const error = ref('')
const formError = ref('')
const customerCatalog = ref<'ready' | 'forbidden' | 'error'>('ready')
const pending = ref(false)
const form = ref({ name: '', customerId: '', priority: 'MEDIUM' as Project['priority'], description: '' })

async function load() {
  error.value = ''
  formError.value = ''
  customerCatalog.value = 'ready'
  const page = Number(route.query.page) || 1
  const projectsTask = listProjects(page)
  const customersTask = customerOptions()
  try {
    const result = await projectsTask
    rows.value = result.projects
    pagination.value = result.pagination
  } catch (caught) {
    rows.value = []
    pagination.value = null
    error.value = presentError(caught, t).summary
  }
  try {
    customers.value = await customersTask
  } catch (caught) {
    customers.value = []
    if (caught instanceof ApiError && caught.status === 403) {
      customerCatalog.value = 'forbidden'
      return
    }
    customerCatalog.value = 'error'
    formError.value = presentError(caught, t).summary
  }
}

async function submit() {
  formError.value = ''
  if (!form.value.name.trim() || !form.value.customerId || !session.user) {
    formError.value = t('common.required')
    return
  }
  pending.value = true
  try {
    const created = await createProject({
      organizationId: session.user.organizationId,
      customerId: form.value.customerId,
      name: form.value.name.trim(),
      priority: form.value.priority,
      ...(form.value.description.trim() ? { description: form.value.description.trim() } : {}),
    })
    await router.push({ name: 'project-detail', params: { id: created.id } })
  } catch (caught) {
    formError.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

watch(() => route.query.page, () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader :title="t('nav.projects')" :description="t('directory.projectsLead')" />
    <p v-if="customerCatalog === 'forbidden'" class="muted">{{ t('directory.projectCreateNeedsCustomers') }}</p>
    <form v-else class="stack" @submit.prevent="submit">
      <div class="form-grid">
        <AppField :label="t('directory.name')" for-id="project-name">
          <input id="project-name" v-model="form.name" required maxlength="200" />
        </AppField>
        <AppField :label="t('directory.customer')" for-id="project-customer">
          <select id="project-customer" v-model="form.customerId" required>
            <option value="">{{ t('directory.choose') }}</option>
            <option v-for="customer in customers" :key="customer.id" :value="customer.id">{{ customer.name }}</option>
          </select>
        </AppField>
        <AppField :label="t('tickets.priority')" for-id="project-priority">
          <select id="project-priority" v-model="form.priority">
            <option v-for="priority in priorities" :key="priority" :value="priority">{{ t(`tickets.${priority}`) }}</option>
          </select>
        </AppField>
        <AppField :label="t('directory.description')" for-id="project-description">
          <textarea id="project-description" v-model="form.description" rows="3" />
        </AppField>
      </div>
      <p v-if="formError" class="error" role="alert">{{ formError }}</p>
      <AppButton type="submit" variant="primary" :loading="pending" :disabled="pending">{{ t('directory.create') }}</AppButton>
    </form>
    <ErrorState v-if="error" :title="error" @retry="load" />
    <EmptyState v-else-if="rows.length === 0" :title="t('directory.empty')" description="" />
    <table v-else class="sheet-table">
      <thead>
        <tr>
          <th>{{ t('directory.name') }}</th>
          <th>{{ t('directory.customer') }}</th>
          <th>{{ t('directory.status') }}</th>
          <th>{{ t('tickets.priority') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td :data-label="t('directory.name')"><RouterLink :to="{ name: 'project-detail', params: { id: row.id } }">{{ row.name }}</RouterLink></td>
          <td :data-label="t('directory.customer')">{{ row.customer?.name || '—' }}</td>
          <td :data-label="t('directory.status')">{{ t(`directory.${row.status}`) }}</td>
          <td :data-label="t('tickets.priority')">{{ t(`tickets.${row.priority}`) }}</td>
        </tr>
      </tbody>
    </table>
    <PaginationBar
      v-if="pagination"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      @change="router.push({ name: 'projects', query: { page: $event } })"
    />
  </div>
</template>

<style scoped>
.form-grid { display: grid; gap: 0.8rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); margin-bottom: 1rem; }
.stack { margin-bottom: 1.5rem; }
</style>
