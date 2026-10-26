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
import { useInboxStore } from '@/stores/inbox'
import { listNotices, markAllNoticesRead, markNoticeRead, type Notice } from '@/features/desk/api'
import type { Pagination } from '@/features/tickets/model'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const inbox = useInboxStore()
const { formatDate } = useFormat()

const rows = ref<Notice[]>([])
const pagination = ref<Pagination | null>(null)
const error = ref('')
const pending = ref(false)
const unreadOnly = () => route.query.unread === '1'

async function load() {
  error.value = ''
  try {
    const result = await listNotices(Number(route.query.page) || 1, unreadOnly() ? false : undefined)
    rows.value = result.notifications
    pagination.value = result.pagination
    await inbox.refresh()
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

async function readOne(row: Notice) {
  if (row.isRead) return
  pending.value = true
  error.value = ''
  try {
    const updated = await markNoticeRead(row.id)
    rows.value = rows.value.map((item) => (item.id === row.id ? updated : item))
    await inbox.refresh()
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function readAll() {
  pending.value = true
  error.value = ''
  try {
    await markAllNoticesRead()
    await load()
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

watch(() => [route.query.page, route.query.unread], () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader :title="t('nav.notifications')" :description="t('desk.notificationsLead')">
      <AppButton :disabled="pending" @click="readAll">{{ t('desk.markAll') }}</AppButton>
    </PageHeader>
    <div class="cluster">
      <AppButton :variant="unreadOnly() ? 'quiet' : 'primary'" @click="router.replace({ name: 'notifications' })">{{ t('desk.all') }}</AppButton>
      <AppButton :variant="unreadOnly() ? 'primary' : 'quiet'" @click="router.replace({ name: 'notifications', query: { unread: '1' } })">{{ t('desk.unread') }}</AppButton>
    </div>
    <p class="muted">{{ t('desk.pollNote') }}</p>
    <ErrorState v-if="error" :title="error" @retry="load" />
    <EmptyState v-else-if="rows.length === 0" :title="t('desk.empty')" description="" />
    <ul v-else>
      <li v-for="row in rows" :key="row.id" :class="{ unread: !row.isRead }">
        <div>
          <strong>{{ row.title }}</strong>
          <p>{{ row.message }}</p>
          <p class="muted">{{ t(`desk.${row.type}`) }} · {{ formatDate(row.createdAt) }}</p>
          <RouterLink
            v-if="row.entityType === 'ticket' && row.entityId"
            :to="{ name: 'ticket-detail', params: { id: row.entityId } }"
          >
            {{ t('nav.tickets') }}
          </RouterLink>
        </div>
        <AppButton v-if="!row.isRead" :disabled="pending" @click="readOne(row)">{{ t('desk.markRead') }}</AppButton>
      </li>
    </ul>
    <PaginationBar
      v-if="pagination"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      @change="router.push({ name: 'notifications', query: { ...(unreadOnly() ? { unread: '1' } : {}), page: $event } })"
    />
  </div>
</template>

<style scoped>
ul { list-style: none; margin: 1rem 0 0; padding: 0; }
li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.9rem 0; border-bottom: 1px solid var(--line); }
li.unread strong { font-weight: 600; }
p { margin: 0.25rem 0; }
</style>
