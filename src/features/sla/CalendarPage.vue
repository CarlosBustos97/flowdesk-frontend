<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { presentError } from '@/api/present-error'
import { useFormat } from '@/composables/useFormat'
import {
  createHoliday,
  deleteHoliday,
  listHolidays,
  listHours,
  saveHours,
  type BusinessHour,
  type Holiday,
} from '@/features/admin/api'

const days = [1, 2, 3, 4, 5, 6, 7]
const { t } = useI18n()
const route = useRoute()
const { formatDate } = useFormat()

const hours = ref<Array<{ dayOfWeek: number; startTime: string; endTime: string }>>(
  days.map((dayOfWeek) => ({ dayOfWeek, startTime: '', endTime: '' })),
)
const holidays = ref<Holiday[]>([])
const holiday = ref({ date: '', name: '' })
const error = ref('')
const notice = ref('')
const pending = ref(false)
const removing = ref<Holiday | null>(null)

function applyHours(rows: BusinessHour[]) {
  hours.value = days.map((dayOfWeek) => {
    const found = rows.find((row) => row.dayOfWeek === dayOfWeek)
    return { dayOfWeek, startTime: found?.startTime ?? '', endTime: found?.endTime ?? '' }
  })
}

async function load() {
  error.value = ''
  const id = String(route.params.id)
  try {
    const [hourRows, holidayRows] = await Promise.all([listHours(id), listHolidays(id)])
    applyHours(hourRows)
    holidays.value = holidayRows
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

async function save() {
  const id = String(route.params.id)
  const businessHours = hours.value.filter((row) => row.startTime && row.endTime)
  if (hours.value.some((row) => Boolean(row.startTime) !== Boolean(row.endTime))) {
    error.value = t('directory.hoursPair')
    return
  }
  pending.value = true
  error.value = ''
  notice.value = ''
  try {
    applyHours(await saveHours(id, businessHours))
    notice.value = t('directory.saved')
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function addHoliday() {
  pending.value = true
  error.value = ''
  try {
    await createHoliday(String(route.params.id), { date: holiday.value.date, name: holiday.value.name.trim() })
    holiday.value = { date: '', name: '' }
    holidays.value = await listHolidays(String(route.params.id))
    notice.value = t('directory.saved')
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function remove() {
  if (!removing.value) return
  const holidayId = removing.value.id
  pending.value = true
  error.value = ''
  try {
    await deleteHoliday(String(route.params.id), holidayId)
    holidays.value = holidays.value.filter((row) => row.id !== holidayId)
    notice.value = t('directory.saved')
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
    removing.value = null
  }
}

watch(() => route.params.id, () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader :title="t('directory.calendar')" :description="t('directory.calendarLead')" />
    <ErrorState v-if="error && holidays.length === 0 && hours.every((row) => !row.startTime)" :title="error" @retry="load" />
    <template v-else>
      <section>
        <h2>{{ t('directory.hours') }}</h2>
        <p class="muted">{{ t('directory.hoursHint') }}</p>
        <div v-for="row in hours" :key="row.dayOfWeek" class="hour">
          <span>{{ t(`directory.days.${row.dayOfWeek}`) }}</span>
          <input v-model="row.startTime" type="time" :aria-label="t('directory.start')" />
          <input v-model="row.endTime" type="time" :aria-label="t('directory.end')" />
        </div>
        <AppButton variant="primary" :loading="pending" :disabled="pending" @click="save">{{ t('directory.replaceHours') }}</AppButton>
      </section>
      <section>
        <h2>{{ t('directory.holidays') }}</h2>
        <p class="muted">{{ t('directory.holidayHint') }}</p>
        <form class="holiday" @submit.prevent="addHoliday">
          <AppField :label="t('directory.holidayDate')" for-id="holiday-date">
            <input id="holiday-date" v-model="holiday.date" type="date" required />
          </AppField>
          <AppField :label="t('directory.holidayName')" for-id="holiday-name">
            <input id="holiday-name" v-model="holiday.name" required maxlength="100" />
          </AppField>
          <AppButton type="submit" variant="primary" :disabled="pending">{{ t('directory.addHoliday') }}</AppButton>
        </form>
        <ul>
          <li v-for="item in holidays" :key="item.id">
            <span>{{ item.name }}</span>
            <time>{{ formatDate(item.date) }}</time>
            <AppButton variant="danger" @click="removing = item">{{ t('directory.removeHoliday') }}</AppButton>
          </li>
        </ul>
      </section>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="notice" role="status">{{ notice }}</p>
    </template>
    <ConfirmDialog
      :open="removing !== null"
      :title="t('directory.confirmTitle')"
      :body="t('directory.confirmHoliday')"
      @update:open="removing = null"
      @confirm="remove"
    />
  </div>
</template>

<style scoped>
h2 { font-size: 1.7rem; margin: 1.4rem 0 0.4rem; }
.hour, .holiday, li { display: flex; flex-wrap: wrap; gap: 0.7rem; align-items: center; }
.hour span, li span { min-width: 7rem; }
ul { list-style: none; margin: 0.8rem 0 0; padding: 0; }
li { padding: 0.6rem 0; border-bottom: 1px solid var(--line); }
</style>
