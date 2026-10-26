<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { presentError } from '@/api/present-error'
import { useSessionStore } from '@/stores/session'
import { ticketStatuses } from '@/features/tickets/model'
import { createWorkflow, listWorkflows, type WorkflowRow } from '@/features/desk/api'

const triggers = ['TICKET_CREATED', 'TICKET_UPDATED', 'TICKET_STATUS_CHANGED', 'TICKET_ASSIGNED', 'TICKET_RESOLVED']
const fields = ['status', 'priority', 'assignedToId']
const operators = ['EQUALS', 'NOT_EQUALS']
const actionTypes = ['ASSIGN_USER', 'CHANGE_STATUS', 'CREATE_NOTIFICATION']

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const rows = ref<WorkflowRow[]>([])
const error = ref('')
const formError = ref('')
const pending = ref(false)
const form = ref({
  name: '',
  triggerEvent: 'TICKET_CREATED',
  field: '',
  operator: 'EQUALS',
  value: '',
  action: 'CREATE_NOTIFICATION',
  userId: '',
  status: 'OPEN',
})

const active = () => route.query.active !== '0'

async function load() {
  error.value = ''
  try {
    const result = await listWorkflows(active())
    rows.value = result.workflows
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

async function submit() {
  formError.value = ''
  if (!session.user || !form.value.name.trim()) {
    formError.value = t('common.required')
    return
  }
  const configuration: Record<string, string> = {}
  if (form.value.action === 'CHANGE_STATUS') configuration.status = form.value.status
  else {
    if (!form.value.userId.trim()) {
      formError.value = t('common.required')
      return
    }
    configuration.userId = form.value.userId.trim()
  }
  pending.value = true
  try {
    const created = await createWorkflow({
      organizationId: session.user.organizationId,
      name: form.value.name.trim(),
      triggerEvent: form.value.triggerEvent,
      ...(form.value.field && form.value.value.trim()
        ? { conditions: [{ field: form.value.field, operator: form.value.operator, value: form.value.value.trim() }] }
        : {}),
      actions: [{ type: form.value.action, configuration, executionOrder: 0 }],
    })
    await router.push({ name: 'workflow-detail', params: { id: created.id } })
  } catch (caught) {
    formError.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

watch(() => route.query.active, () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader :title="t('nav.workflows')" :description="t('desk.workflowsLead')" />
    <p class="muted">{{ t('desk.noBuilder') }}</p>
    <div class="cluster">
      <AppButton :variant="active() ? 'primary' : 'quiet'" @click="router.replace({ name: 'workflows', query: { active: '1' } })">{{ t('directory.showActive') }}</AppButton>
      <AppButton :variant="active() ? 'quiet' : 'primary'" @click="router.replace({ name: 'workflows', query: { active: '0' } })">{{ t('directory.showInactive') }}</AppButton>
    </div>
    <form class="stack" @submit.prevent="submit">
      <AppField :label="t('directory.name')" for-id="workflow-name">
        <input id="workflow-name" v-model="form.name" required maxlength="150" />
      </AppField>
      <AppField :label="t('desk.trigger')" for-id="workflow-trigger">
        <select id="workflow-trigger" v-model="form.triggerEvent">
          <option v-for="trigger in triggers" :key="trigger" :value="trigger">{{ t(`desk.${trigger}`) }}</option>
        </select>
      </AppField>
      <fieldset>
        <legend>{{ t('desk.condition') }}</legend>
        <AppField :label="t('desk.field')" for-id="workflow-field">
          <select id="workflow-field" v-model="form.field">
            <option value="">{{ t('desk.noCondition') }}</option>
            <option v-for="field in fields" :key="field" :value="field">{{ t(`desk.${field}`) }}</option>
          </select>
        </AppField>
        <AppField :label="t('desk.operator')" for-id="workflow-operator">
          <select id="workflow-operator" v-model="form.operator">
            <option v-for="operator in operators" :key="operator" :value="operator">{{ t(`desk.${operator}`) }}</option>
          </select>
        </AppField>
        <AppField :label="t('desk.value')" for-id="workflow-value">
          <input id="workflow-value" v-model="form.value" maxlength="200" />
        </AppField>
      </fieldset>
      <AppField :label="t('desk.action')" for-id="workflow-action">
        <select id="workflow-action" v-model="form.action">
          <option v-for="action in actionTypes" :key="action" :value="action">{{ t(`desk.${action}`) }}</option>
        </select>
      </AppField>
      <AppField v-if="form.action === 'CHANGE_STATUS'" :label="t('directory.status')" for-id="workflow-status">
        <select id="workflow-status" v-model="form.status">
          <option v-for="status in ticketStatuses" :key="status" :value="status">{{ t(`tickets.${status}`) }}</option>
        </select>
      </AppField>
      <AppField v-else :label="t('desk.userId')" for-id="workflow-user" :hint="t('desk.userHint')">
        <input id="workflow-user" v-model="form.userId" />
      </AppField>
      <p v-if="formError" class="error" role="alert">{{ formError }}</p>
      <AppButton type="submit" variant="primary" :loading="pending" :disabled="pending">{{ t('directory.create') }}</AppButton>
    </form>
    <ErrorState v-if="error" :title="error" @retry="load" />
    <EmptyState v-else-if="rows.length === 0" :title="t('directory.empty')" description="" />
    <ul v-else>
      <li v-for="row in rows" :key="row.id">
        <RouterLink :to="{ name: 'workflow-detail', params: { id: row.id } }">{{ row.name }}</RouterLink>
        <span>{{ t(`desk.${row.triggerEvent}`) }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.stack, fieldset { display: grid; gap: 0.7rem; margin: 1rem 0; }
fieldset { border: 1px solid var(--line); padding: 0.8rem; }
ul { list-style: none; margin: 0; padding: 0; }
li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.7rem 0; border-bottom: 1px solid var(--line); }
</style>
