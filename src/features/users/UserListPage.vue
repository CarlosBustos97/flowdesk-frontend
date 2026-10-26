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
import { createMember, listMembers, type Member } from '@/features/admin/api'
import type { Pagination } from '@/features/tickets/model'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const rows = ref<Member[]>([])
const pagination = ref<Pagination | null>(null)
const error = ref('')
const formError = ref('')
const pending = ref(false)
const form = ref({ name: '', email: '', password: '', roleId: '' })

async function load() {
  error.value = ''
  try {
    const result = await listMembers(Number(route.query.page) || 1)
    rows.value = result.users
    pagination.value = result.pagination
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

async function submit() {
  formError.value = ''
  if (!session.user) return
  if (form.value.password.length < 8) {
    formError.value = t('common.tooShort', { min: 8 })
    return
  }
  pending.value = true
  try {
    const created = await createMember({
      name: form.value.name.trim(),
      email: form.value.email.trim(),
      password: form.value.password,
      organizationId: session.user.organizationId,
      roleId: form.value.roleId.trim(),
    })
    form.value.password = ''
    await router.push({ name: 'user-detail', params: { id: created.id } })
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
    <PageHeader :title="t('nav.users')" :description="t('directory.usersLead')" />
    <form class="stack" @submit.prevent="submit">
      <p class="muted">{{ t('directory.roleHint') }}</p>
      <div class="form-grid">
        <AppField :label="t('directory.name')" for-id="member-name">
          <input id="member-name" v-model="form.name" required minlength="2" maxlength="100" />
        </AppField>
        <AppField :label="t('directory.email')" for-id="member-email">
          <input id="member-email" v-model="form.email" type="email" required autocomplete="off" />
        </AppField>
        <AppField :label="t('directory.password')" for-id="member-password">
          <input id="member-password" v-model="form.password" type="password" required minlength="8" maxlength="100" autocomplete="new-password" />
        </AppField>
        <AppField :label="t('directory.role')" for-id="member-role">
          <input id="member-role" v-model="form.roleId" required />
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
          <th>{{ t('directory.email') }}</th>
          <th>{{ t('directory.status') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td :data-label="t('directory.name')"><RouterLink :to="{ name: 'user-detail', params: { id: row.id } }">{{ row.name }}</RouterLink></td>
          <td :data-label="t('directory.email')">{{ row.email }}</td>
          <td :data-label="t('directory.status')">{{ t(`directory.${row.status}`) }}</td>
        </tr>
      </tbody>
    </table>
    <PaginationBar
      v-if="pagination"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      @change="router.push({ name: 'users', query: { page: $event } })"
    />
  </div>
</template>

<style scoped>
.form-grid { display: grid; gap: 0.8rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); margin: 0.8rem 0 1rem; }
.stack { margin-bottom: 1.5rem; }
</style>
