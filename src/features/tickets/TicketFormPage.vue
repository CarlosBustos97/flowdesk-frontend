<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import { ApiError } from '@/api/http'
import { presentError } from '@/api/present-error'
import { useSessionStore } from '@/stores/session'
import { useAccessStore } from '@/stores/access'
import { createTicket } from '@/features/tickets/api'
import { categoryOptions, customerOptions, policyOptions, projectOptions, userOptions, type Option } from '@/features/tickets/lookups'
import { priorities, type Priority } from '@/features/tickets/model'

const { t } = useI18n()
const router = useRouter()
const session = useSessionStore()
const access = useAccessStore()

const form = reactive({
  customerId: '',
  projectId: '',
  categoryId: '',
  assignedToId: '',
  subject: '',
  description: '',
  priority: 'MEDIUM' as Priority,
  slaPolicyId: '',
})
const errors = reactive({ subject: '', description: '', customerId: '', slaPolicyId: '' })
const formError = ref('')
const pending = ref(false)
const customers = ref<Option[]>([])
const projects = ref<Option[]>([])
const categories = ref<Option[]>([])
const users = ref<Option[]>([])
const policies = ref<Option[]>([])
const lookupsError = ref('')

const canListUsers = computed(() => access.sections.users !== 'forbidden')

async function loadLookups() {
  lookupsError.value = ''
  const tasks: Promise<unknown>[] = [
    customerOptions().then((rows) => { customers.value = rows }),
    categoryOptions()
      .then((rows) => { categories.value = rows })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 403) {
          categories.value = []
          return
        }
        throw error
      }),
  ]
  if (canListUsers.value) tasks.push(userOptions().then((rows) => { users.value = rows }))
  try {
    await Promise.all(tasks)
  } catch (error) {
    lookupsError.value = presentError(error, t).summary
  }
}

async function loadPolicies() {
  policies.value = []
  form.slaPolicyId = ''
  try {
    policies.value = await policyOptions(form.priority)
  } catch (error) {
    lookupsError.value = presentError(error, t).summary
  }
}

watch(() => form.customerId, async (customerId) => {
  form.projectId = ''
  projects.value = []
  if (!customerId) return
  try {
    projects.value = await projectOptions(customerId)
  } catch (error) {
    lookupsError.value = presentError(error, t).summary
  }
})

watch(() => form.priority, () => {
  void loadPolicies()
})

void loadLookups()
void loadPolicies()

function validate() {
  errors.subject = form.subject.trim() ? '' : t('common.required')
  if (form.subject.trim().length > 200) errors.subject = t('common.tooLong', { max: 200 })
  errors.description = form.description.trim() ? '' : t('common.required')
  if (form.description.trim().length > 2000) errors.description = t('common.tooLong', { max: 2000 })
  errors.customerId = form.customerId ? '' : t('tickets.needCustomer')
  errors.slaPolicyId = form.slaPolicyId ? '' : t('tickets.policyMismatch')
  return !errors.subject && !errors.description && !errors.customerId && !errors.slaPolicyId
}

async function submit() {
  formError.value = ''
  if (!validate() || pending.value || !session.user) return
  pending.value = true
  try {
    const created = await createTicket({
      organizationId: session.user.organizationId,
      customerId: form.customerId,
      subject: form.subject.trim(),
      description: form.description.trim(),
      priority: form.priority,
      slaPolicyId: form.slaPolicyId,
      ...(form.projectId ? { projectId: form.projectId } : {}),
      ...(form.categoryId ? { categoryId: form.categoryId } : {}),
      ...(form.assignedToId ? { assignedToId: form.assignedToId } : {}),
    })
    await router.push({ name: 'ticket-detail', params: { id: created.id } })
  } catch (error) {
    formError.value = presentError(error, t).summary
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="page">
    <PageHeader :title="t('home.newTicket')" :description="t('tickets.policyMismatch')">
      <RouterLink class="btn btn-quiet" :to="{ name: 'tickets' }">{{ t('tickets.back') }}</RouterLink>
    </PageHeader>
    <p v-if="lookupsError" class="banner" role="alert">{{ lookupsError }}</p>
    <form class="stack panel" @submit.prevent="submit">
      <AppField :label="t('tickets.subject')" for-id="subject" :error="errors.subject">
        <input id="subject" v-model="form.subject" maxlength="200" required />
      </AppField>
      <AppField :label="t('tickets.descriptionField')" for-id="description" :error="errors.description">
        <textarea id="description" v-model="form.description" maxlength="2000" required />
      </AppField>
      <AppField :label="t('tickets.customer')" for-id="customer" :error="errors.customerId">
        <select id="customer" v-model="form.customerId" required>
          <option value="">{{ t('tickets.none') }}</option>
          <option v-for="customer in customers" :key="customer.id" :value="customer.id">{{ customer.name }}</option>
        </select>
      </AppField>
      <AppField :label="t('tickets.project')" for-id="project">
        <select id="project" v-model="form.projectId" :disabled="!form.customerId">
          <option value="">{{ t('tickets.none') }}</option>
          <option v-for="project in projects" :key="project.id" :value="project.id">{{ project.name }}</option>
        </select>
      </AppField>
      <AppField :label="t('tickets.category')" for-id="category">
        <select id="category" v-model="form.categoryId">
          <option value="">{{ t('tickets.none') }}</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
        </select>
      </AppField>
      <AppField :label="t('tickets.priority')" for-id="priority">
        <select id="priority" v-model="form.priority">
          <option v-for="priority in priorities" :key="priority" :value="priority">{{ t(`tickets.${priority}`) }}</option>
        </select>
      </AppField>
      <AppField :label="t('tickets.slaPolicy')" for-id="policy" :error="errors.slaPolicyId">
        <select id="policy" v-model="form.slaPolicyId" required>
          <option value="">{{ t('tickets.none') }}</option>
          <option v-for="policy in policies" :key="policy.id" :value="policy.id">{{ policy.name }}</option>
        </select>
      </AppField>
      <AppField v-if="canListUsers" :label="t('tickets.assignee')" for-id="assignee">
        <select id="assignee" v-model="form.assignedToId">
          <option value="">{{ t('tickets.unassigned') }}</option>
          <option v-for="user in users" :key="user.id" :value="user.id">{{ user.name }}</option>
        </select>
      </AppField>
      <p v-else class="muted">{{ t('tickets.usersHidden') }}</p>
      <p v-if="formError" class="banner" role="alert">{{ formError }}</p>
      <AppButton type="submit" variant="primary" :loading="pending">
        {{ pending ? t('tickets.creating') : t('tickets.create') }}
      </AppButton>
    </form>
  </div>
</template>

<style scoped>
.banner {
  margin: 0 0 1rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid #e2c2b6;
  background: var(--danger-wash);
  color: var(--terracotta-ink);
}
</style>
