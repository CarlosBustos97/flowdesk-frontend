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
import { priorities } from '@/features/tickets/model'
import {
  createCalendar,
  createPolicy,
  listCalendars,
  listPolicies,
  setPolicyActive,
  type Policy,
  type WorkCalendar,
} from '@/features/admin/api'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const policies = ref<Policy[]>([])
const calendars = ref<WorkCalendar[]>([])
const calendarChoices = ref<WorkCalendar[]>([])
const error = ref('')
const formError = ref('')
const pending = ref(false)
const policyForm = ref({ name: '', priority: 'MEDIUM' as Policy['priority'], first: 60, resolution: 480, calendarId: '' })
const calendarForm = ref({ name: '', timezone: 'Europe/Madrid' })

const active = () => route.query.active !== '0'

async function load() {
  error.value = ''
  try {
    const [policyResult, calendarResult, choices] = await Promise.all([
      listPolicies(active()),
      listCalendars(active()),
      listCalendars(true),
    ])
    policies.value = policyResult.slaPolicies
    calendars.value = calendarResult.slaCalendars
    calendarChoices.value = choices.slaCalendars
    if (!policyForm.value.calendarId && choices.slaCalendars[0]) {
      policyForm.value.calendarId = choices.slaCalendars[0].id
    }
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

async function addPolicy() {
  formError.value = ''
  if (!session.user || !policyForm.value.calendarId || policyForm.value.first < 1 || policyForm.value.resolution < 1) {
    formError.value = t('common.required')
    return
  }
  pending.value = true
  try {
    await createPolicy({
      organizationId: session.user.organizationId,
      name: policyForm.value.name.trim(),
      priority: policyForm.value.priority,
      firstResponseMinutes: Number(policyForm.value.first),
      resolutionMinutes: Number(policyForm.value.resolution),
      slaCalendarId: policyForm.value.calendarId,
    })
    policyForm.value.name = ''
    await load()
  } catch (caught) {
    formError.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function addCalendar() {
  formError.value = ''
  if (!session.user || !calendarForm.value.name.trim() || !calendarForm.value.timezone.trim()) {
    formError.value = t('common.required')
    return
  }
  pending.value = true
  try {
    const created = await createCalendar({
      organizationId: session.user.organizationId,
      name: calendarForm.value.name.trim(),
      timezone: calendarForm.value.timezone.trim(),
    })
    calendarForm.value.name = ''
    await router.push({ name: 'calendar-detail', params: { id: created.id } })
  } catch (caught) {
    formError.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function toggle(policy: Policy) {
  error.value = ''
  try {
    await setPolicyActive(policy.id, !policy.isActive)
    await load()
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

watch(() => route.query.active, () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader :title="t('nav.sla')" :description="t('directory.slaLead')" />
    <div class="cluster">
      <AppButton :variant="active() ? 'primary' : 'quiet'" @click="router.replace({ name: 'sla', query: { active: '1' } })">{{ t('directory.showActive') }}</AppButton>
      <AppButton :variant="active() ? 'quiet' : 'primary'" @click="router.replace({ name: 'sla', query: { active: '0' } })">{{ t('directory.showInactive') }}</AppButton>
    </div>
    <p class="muted">{{ t('directory.activeFilterNote') }}</p>
    <ErrorState v-if="error" :title="error" @retry="load" />
    <div v-else class="columns">
      <section>
        <h2>{{ t('directory.policies') }}</h2>
        <form @submit.prevent="addPolicy">
          <AppField :label="t('directory.name')" for-id="policy-name">
            <input id="policy-name" v-model="policyForm.name" required maxlength="100" />
          </AppField>
          <AppField :label="t('tickets.priority')" for-id="policy-priority">
            <select id="policy-priority" v-model="policyForm.priority">
              <option v-for="priority in priorities" :key="priority" :value="priority">{{ t(`tickets.${priority}`) }}</option>
            </select>
          </AppField>
          <AppField :label="t('directory.minutesFirst')" for-id="policy-first">
            <input id="policy-first" v-model.number="policyForm.first" type="number" min="1" required />
          </AppField>
          <AppField :label="t('directory.minutesResolution')" for-id="policy-resolution">
            <input id="policy-resolution" v-model.number="policyForm.resolution" type="number" min="1" required />
          </AppField>
          <AppField :label="t('directory.calendar')" for-id="policy-calendar">
            <select id="policy-calendar" v-model="policyForm.calendarId" required>
              <option value="">{{ t('directory.choose') }}</option>
              <option v-for="calendar in calendarChoices" :key="calendar.id" :value="calendar.id">{{ calendar.name }}</option>
            </select>
          </AppField>
          <AppButton type="submit" variant="primary" :loading="pending" :disabled="pending">{{ t('directory.create') }}</AppButton>
        </form>
        <EmptyState v-if="policies.length === 0" :title="t('directory.empty')" description="" />
        <ul v-else>
          <li v-for="policy in policies" :key="policy.id">
            <strong>{{ policy.name }}</strong>
            <span>{{ t(`tickets.${policy.priority}`) }} · {{ policy.firstResponseMinutes }}/{{ policy.resolutionMinutes }}</span>
            <span v-if="policy.slaCalendar">{{ policy.slaCalendar.name }}</span>
            <AppButton @click="toggle(policy)">{{ policy.isActive ? t('directory.deactivate') : t('directory.activate') }}</AppButton>
          </li>
        </ul>
      </section>
      <section>
        <h2>{{ t('directory.calendars') }}</h2>
        <form @submit.prevent="addCalendar">
          <AppField :label="t('directory.name')" for-id="calendar-name">
            <input id="calendar-name" v-model="calendarForm.name" required maxlength="100" />
          </AppField>
          <AppField :label="t('directory.timezone')" for-id="calendar-timezone" :hint="t('directory.timezoneHint')">
            <input id="calendar-timezone" v-model="calendarForm.timezone" required />
          </AppField>
          <AppButton type="submit" variant="primary" :loading="pending" :disabled="pending">{{ t('directory.newCalendar') }}</AppButton>
        </form>
        <EmptyState v-if="calendars.length === 0" :title="t('directory.empty')" description="" />
        <ul v-else>
          <li v-for="calendar in calendars" :key="calendar.id">
            <RouterLink :to="{ name: 'calendar-detail', params: { id: calendar.id } }">{{ calendar.name }}</RouterLink>
            <span>{{ calendar.timezone }}</span>
          </li>
        </ul>
      </section>
    </div>
    <p v-if="formError" class="error" role="alert">{{ formError }}</p>
  </div>
</template>

<style scoped>
.columns { display: grid; gap: 2rem; grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); margin-top: 1.2rem; }
h2 { font-size: 1.7rem; margin: 0 0 0.8rem; }
ul { list-style: none; margin: 1rem 0 0; padding: 0; }
li { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; padding: 0.7rem 0; border-bottom: 1px solid var(--line); }
form { display: grid; gap: 0.7rem; }
</style>
