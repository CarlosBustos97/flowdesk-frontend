<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppButton from '@/components/ui/AppButton.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { presentError } from '@/api/present-error'
import { useFormat } from '@/composables/useFormat'
import {
  attachmentProblem,
  deleteAttachment,
  listAttachments,
  uploadAttachment,
  type AttachmentRow,
} from '@/features/tickets/api'

const props = defineProps<{ ticketId: string }>()
const { t } = useI18n()
const { formatDate, formatBytes } = useFormat()

const rows = ref<AttachmentRow[]>([])
const error = ref('')
const pending = ref(false)
const removing = ref<AttachmentRow | null>(null)

async function load() {
  error.value = ''
  try {
    const result = await listAttachments(props.ticketId)
    rows.value = result.attachments
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

async function onFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || pending.value) return
  const problem = attachmentProblem(file)
  if (problem === 'type') {
    error.value = t('tickets.fileType')
    return
  }
  if (problem === 'size') {
    error.value = t('tickets.fileSize')
    return
  }
  pending.value = true
  error.value = ''
  try {
    await uploadAttachment(props.ticketId, file)
    await load()
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function confirmDelete() {
  if (!removing.value) return
  const id = removing.value.id
  removing.value = null
  try {
    await deleteAttachment(id)
    await load()
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

onMounted(() => {
  void load()
})
</script>

<template>
  <section class="stack">
    <h2>{{ t('tickets.attachments') }}</h2>
    <p class="muted">{{ t('tickets.uploadHint') }}</p>
    <p v-if="error" class="banner" role="alert">{{ error }}</p>
    <p v-if="rows.length === 0" class="muted">{{ t('tickets.noAttachments') }}</p>
    <ul v-else class="files">
      <li v-for="row in rows" :key="row.id">
        <span>{{ row.originalName }}</span>
        <span class="muted">{{ row.mimeType }} · {{ formatBytes(row.fileSize) }} · {{ formatDate(row.createdAt) }}</span>
        <AppButton variant="text" @click="removing = row">{{ t('tickets.deleteAttachment') }}</AppButton>
      </li>
    </ul>
    <label class="btn btn-quiet">
      {{ pending ? t('common.saving') : t('tickets.upload') }}
      <input class="sr-only" type="file" accept=".pdf,.png,.jpg,.jpeg,.txt,application/pdf,image/png,image/jpeg,text/plain" :disabled="pending" @change="onFile" />
    </label>
    <ConfirmDialog
      :open="removing !== null"
      :title="t('tickets.deleteAttachment')"
      :body="t('tickets.confirmStatusBody')"
      @update:open="removing = null"
      @confirm="confirmDelete"
    />
  </section>
</template>

<style scoped>
h2 { margin: 0; font-size: 1.8rem; }
.files { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.7rem; }
.files li { display: grid; gap: 0.15rem; border-top: 1px solid var(--line); padding-top: 0.6rem; }
.banner { color: var(--terracotta-ink); }
label.btn { width: fit-content; }
</style>
