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
import { presentError } from '@/api/present-error'
import { useSessionStore } from '@/stores/session'
import { createCustomer, listCustomers, type Customer } from '@/features/admin/api'
import type { Pagination } from '@/features/tickets/model'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const rows = ref<Customer[]>([])
const pagination = ref<Pagination | null>(null)
const error = ref('')
const formError = ref('')
const pending = ref(false)
const form = ref({ name: '', email: '', phone: '', company: '' })

async function load() {
  error.value = ''
  try {
    const page = Number(route.query.page) || 1
    const result = await listCustomers(page)
    rows.value = result.customers
    pagination.value = result.pagination
  } catch (caught) {
    rows.value = []
    error.value = presentError(caught, t).summary
  }
}

async function submit() {
  formError.value = ''
  if (form.value.name.trim().length < 2) {
    formError.value = t('common.tooShort', { min: 2 })
    return
  }
  if (!session.user) return
  pending.value = true
  try {
    const created = await createCustomer({
      organizationId: session.user.organizationId,
      name: form.value.name.trim(),
      ...(form.value.email.trim() ? { email: form.value.email.trim() } : {}),
      ...(form.value.phone.trim() ? { phone: form.value.phone.trim() } : {}),
      ...(form.value.company.trim() ? { company: form.value.company.trim() } : {}),
    })
    form.value = { name: '', email: '', phone: '', company: '' }
    await router.push({ name: 'customer-detail', params: { id: created.id } })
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
    <PageHeader :title="t('nav.customers')" :description="t('directory.customersLead')" />
    <form class="stack" @submit.prevent="submit">
      <div class="form-grid">
        <AppField :label="t('directory.name')" for-id="customer-name" :error="form.name ? '' : undefined">
          <input id="customer-name" v-model="form.name" required minlength="2" maxlength="100" />
        </AppField>
        <AppField :label="t('directory.company')" for-id="customer-company">
          <input id="customer-company" v-model="form.company" maxlength="100" />
        </AppField>
        <AppField :label="t('directory.email')" for-id="customer-email">
          <input id="customer-email" v-model="form.email" type="email" autocomplete="off" />
        </AppField>
        <AppField :label="t('directory.phone')" for-id="customer-phone" :hint="t('directory.phoneHint')">
          <input id="customer-phone" v-model="form.phone" maxlength="15" />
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
          <th>{{ t('directory.company') }}</th>
          <th>{{ t('directory.email') }}</th>
          <th>{{ t('directory.status') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td :data-label="t('directory.name')"><RouterLink :to="{ name: 'customer-detail', params: { id: row.id } }">{{ row.name }}</RouterLink></td>
          <td :data-label="t('directory.company')">{{ row.company || '—' }}</td>
          <td :data-label="t('directory.email')">{{ row.email || '—' }}</td>
          <td :data-label="t('directory.status')"><span class="mark">{{ t(`directory.${row.status}`) }}</span></td>
        </tr>
      </tbody>
    </table>
    <PaginationBar
      v-if="pagination"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      @change="router.push({ name: 'customers', query: { page: $event } })"
    />
  </div>
</template>

<style scoped>
.form-grid { display: grid; gap: 0.8rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); margin-bottom: 1rem; }
.stack { margin-bottom: 1.5rem; }
</style>
