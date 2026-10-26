<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import CommentThread from '@/features/tickets/CommentThread.vue'
import AttachmentPanel from '@/features/tickets/AttachmentPanel.vue'
import { ApiError } from '@/api/http'
import { presentError } from '@/api/present-error'
import { useFormat } from '@/composables/useFormat'
import { useAccessStore } from '@/stores/access'
import { changeTicket, getTicket, updateTicket } from '@/features/tickets/api'
import { categoryOptions, customerOptions, projectOptions, userOptions, type Option } from '@/features/tickets/lookups'
import {
  actionsFor,
  priorityMark,
  statusMark,
  type Ticket,
  type TicketAction,
} from '@/features/tickets/model'

const route = useRoute()
const { t } = useI18n()
const access = useAccessStore()
const { formatDate } = useFormat()

const ticket = ref<Ticket | null>(null)
const error = ref('')
const actionError = ref('')
const pending = ref(false)
const saving = ref(false)
const nextAction = ref<TicketAction | null>(null)
const customers = ref<Option[]>([])
const projects = ref<Option[]>([])
const categories = ref<Option[]>([])
const users = ref<Option[]>([])
const edit = reactive({
  subject: '',
  description: '',
  customerId: '',
  projectId: '',
  categoryId: '',
  assignedToId: '',
})

const id = computed(() => String(route.params.id))
const actions = computed(() => (ticket.value ? actionsFor(ticket.value.status) : []))
const canListUsers = computed(() => access.sections.users !== 'forbidden')

function fill(current: Ticket) {
  edit.subject = current.subject
  edit.description = current.description ?? ''
  edit.customerId = current.customer?.id ?? ''
  edit.projectId = current.project?.id ?? ''
  edit.categoryId = current.category?.id ?? ''
  edit.assignedToId = current.assignedTo?.id ?? ''
}

function keepCurrent(rows: Option[], current?: { id: string; name: string } | null) {
  if (!current?.id || rows.some((row) => row.id === current.id)) return rows
  return [{ id: current.id, name: current.name }, ...rows]
}

async function optionalCatalog(loadRows: () => Promise<Option[]>, apply: (rows: Option[]) => void) {
  try {
    apply(await loadRows())
  } catch (caught) {
    apply([])
    if (caught instanceof ApiError && caught.status === 403) return
    actionError.value = presentError(caught, t).summary
  }
}

async function load() {
  error.value = ''
  actionError.value = ''
  try {
    ticket.value = await getTicket(id.value)
    fill(ticket.value)
  } catch (caught) {
    ticket.value = null
    error.value = presentError(caught, t).summary
    return
  }
  const current = ticket.value
  await Promise.all([
    optionalCatalog(customerOptions, (rows) => {
      customers.value = keepCurrent(rows, current.customer)
    }),
    optionalCatalog(categoryOptions, (rows) => {
      categories.value = keepCurrent(rows, current.category)
    }),
    canListUsers.value
      ? optionalCatalog(userOptions, (rows) => {
          users.value = keepCurrent(rows, current.assignedTo)
        })
      : Promise.resolve(),
    edit.customerId
      ? optionalCatalog(() => projectOptions(edit.customerId), (rows) => {
          projects.value = keepCurrent(rows, current.project)
        })
      : Promise.resolve(),
  ])
}

watch(id, () => {
  void load()
}, { immediate: true })

watch(() => edit.customerId, async (customerId, previous) => {
  if (!previous || customerId === previous) return
  edit.projectId = ''
  try {
    projects.value = customerId ? await projectOptions(customerId) : []
  } catch (caught) {
    actionError.value = presentError(caught, t).summary
  }
})

async function confirmAction() {
  if (!nextAction.value || pending.value) return
  const action = nextAction.value
  nextAction.value = null
  pending.value = true
  actionError.value = ''
  try {
    ticket.value = await changeTicket(id.value, action)
    if (ticket.value) fill(ticket.value)
  } catch (caught) {
    actionError.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function save() {
  if (!ticket.value || saving.value) return
  const body: Parameters<typeof updateTicket>[1] = {}
  if (edit.subject.trim() !== ticket.value.subject) body.subject = edit.subject.trim()
  if (edit.description.trim() !== (ticket.value.description ?? '')) body.description = edit.description.trim()
  if (edit.customerId && edit.customerId !== ticket.value.customer?.id) body.customerId = edit.customerId
  if (edit.projectId && edit.projectId !== ticket.value.project?.id) body.projectId = edit.projectId
  if (edit.categoryId && edit.categoryId !== ticket.value.category?.id) body.categoryId = edit.categoryId
  if (edit.assignedToId && edit.assignedToId !== ticket.value.assignedTo?.id) body.assignedToId = edit.assignedToId
  if (Object.keys(body).length === 0) return
  saving.value = true
  actionError.value = ''
  try {
    ticket.value = await updateTicket(id.value, body)
    if (ticket.value) fill(ticket.value)
  } catch (caught) {
    actionError.value = presentError(caught, t).summary
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page">
    <p v-if="!ticket && !error" class="muted">{{ t('common.loading') }}</p>
    <ErrorState v-else-if="error && !ticket" :title="error" @retry="load" />
    <template v-else-if="ticket">
      <PageHeader :title="ticket.subject" :description="ticket.customer?.name ?? ''">
        <RouterLink class="btn btn-quiet" :to="{ name: 'tickets' }">{{ t('tickets.back') }}</RouterLink>
      </PageHeader>
      <div class="cluster" style="margin-bottom: 1rem">
        <span class="mark" :class="statusMark(ticket.status)">{{ t(`tickets.${ticket.status}`) }}</span>
        <span class="mark" :class="priorityMark(ticket.priority)">{{ t(`tickets.${ticket.priority}`) }}</span>
      </div>
      <p class="lead">{{ ticket.description }}</p>
      <dl class="facts">
        <div><dt>{{ t('tickets.assignee') }}</dt><dd>{{ ticket.assignedTo?.name ?? t('tickets.unassigned') }}</dd></div>
        <div><dt>{{ t('tickets.project') }}</dt><dd>{{ ticket.project?.name ?? t('tickets.none') }}</dd></div>
        <div><dt>{{ t('tickets.category') }}</dt><dd>{{ ticket.category?.name ?? t('tickets.none') }}</dd></div>
        <div><dt>{{ t('tickets.slaPolicy') }}</dt><dd>{{ ticket.slaPolicy?.name ?? t('tickets.none') }}</dd></div>
        <div><dt>{{ t('tickets.slaDue') }}</dt><dd>{{ formatDate(ticket.slaDueAt) || t('tickets.none') }}</dd></div>
        <div><dt>{{ t('tickets.firstResponse') }}</dt><dd>{{ formatDate(ticket.firstResponseAt) || t('tickets.noFirstResponse') }}</dd></div>
      </dl>
      <p class="muted">{{ t('tickets.slaNote') }}</p>
      <div class="cluster" style="margin: 1rem 0">
        <AppButton
          v-for="action in actions"
          :key="action"
          :variant="action === 'close' ? 'danger' : 'quiet'"
          :loading="pending"
          @click="nextAction = action"
        >
          {{ t(`tickets.${action === 'pending' ? 'pendingAction' : action}`) }}
        </AppButton>
      </div>
      <p v-if="actionError" class="banner" role="alert">{{ actionError }}</p>
      <details class="panel">
        <summary>{{ t('tickets.edit') }}</summary>
        <form class="stack" @submit.prevent="save">
          <AppField :label="t('tickets.subject')" for-id="edit-subject">
            <input id="edit-subject" v-model="edit.subject" maxlength="200" />
          </AppField>
          <AppField :label="t('tickets.descriptionField')" for-id="edit-description">
            <textarea id="edit-description" v-model="edit.description" maxlength="2000" />
          </AppField>
          <AppField :label="t('tickets.customer')" for-id="edit-customer">
            <select id="edit-customer" v-model="edit.customerId">
              <option v-for="customer in customers" :key="customer.id" :value="customer.id">{{ customer.name }}</option>
            </select>
          </AppField>
          <AppField :label="t('tickets.project')" for-id="edit-project">
            <select id="edit-project" v-model="edit.projectId">
              <option value="">{{ t('tickets.none') }}</option>
              <option v-for="project in projects" :key="project.id" :value="project.id">{{ project.name }}</option>
            </select>
          </AppField>
          <AppField :label="t('tickets.category')" for-id="edit-category">
            <select id="edit-category" v-model="edit.categoryId">
              <option value="">{{ t('tickets.none') }}</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
            </select>
          </AppField>
          <AppField v-if="canListUsers" :label="t('tickets.assignee')" for-id="edit-assignee">
            <select id="edit-assignee" v-model="edit.assignedToId">
              <option value="">{{ t('tickets.unassigned') }}</option>
              <option v-for="user in users" :key="user.id" :value="user.id">{{ user.name }}</option>
            </select>
          </AppField>
          <AppButton type="submit" variant="primary" :loading="saving">{{ t('tickets.save') }}</AppButton>
        </form>
      </details>
      <CommentThread :ticket-id="ticket.id" />
      <AttachmentPanel :ticket-id="ticket.id" />
      <ConfirmDialog
        :open="nextAction !== null"
        :title="t('tickets.confirmStatus')"
        :body="t('tickets.confirmStatusBody')"
        @update:open="nextAction = null"
        @confirm="confirmAction"
      />
    </template>
  </div>
</template>

<style scoped>
.lead { white-space: pre-wrap; max-width: 46rem; }
.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 0.8rem 1rem; margin: 1.2rem 0; }
.facts div { border-top: 1px solid var(--line); padding-top: 0.4rem; }
dt { font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
dd { margin: 0.2rem 0 0; }
details { margin: 1rem 0 1.5rem; }
summary { cursor: pointer; font-weight: 600; }
form { margin-top: 0.9rem; }
.banner { color: var(--terracotta-ink); }
</style>
