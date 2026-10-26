<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppButton from '@/components/ui/AppButton.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { presentError } from '@/api/present-error'
import { useFormat } from '@/composables/useFormat'
import { createComment, deleteComment, listComments, type Comment } from '@/features/tickets/api'

const props = defineProps<{ ticketId: string }>()
const { t } = useI18n()
const { formatDate } = useFormat()

const comments = ref<Comment[]>([])
const content = ref('')
const isInternal = ref(false)
const error = ref('')
const pending = ref(false)
const removing = ref<Comment | null>(null)

async function load() {
  error.value = ''
  try {
    const result = await listComments(props.ticketId)
    comments.value = result.comments
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

async function send() {
  if (pending.value || !content.value.trim()) return
  pending.value = true
  error.value = ''
  try {
    await createComment(props.ticketId, content.value.trim(), isInternal.value)
    content.value = ''
    isInternal.value = false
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
  error.value = ''
  try {
    await deleteComment(id)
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
    <h2>{{ t('tickets.comments') }}</h2>
    <p v-if="error" class="banner" role="alert">{{ error }}</p>
    <p v-if="comments.length === 0" class="muted">{{ t('tickets.noComments') }}</p>
    <article v-for="comment in comments" :key="comment.id" class="note" :class="{ internal: comment.isInternal }">
      <header>
        <strong>{{ comment.user.name }}</strong>
        <span class="muted">{{ formatDate(comment.createdAt) }}</span>
        <span v-if="comment.isInternal" class="mark mark-wait">{{ t('tickets.internal') }}</span>
      </header>
      <p>{{ comment.content }}</p>
      <AppButton variant="text" @click="removing = comment">{{ t('tickets.deleteComment') }}</AppButton>
    </article>
    <form class="stack" @submit.prevent="send">
      <label class="sr-only" for="comment">{{ t('tickets.comments') }}</label>
      <textarea id="comment" v-model="content" maxlength="5000" :placeholder="t('tickets.commentPlaceholder')" />
      <label class="check">
        <input v-model="isInternal" type="checkbox" />
        {{ t('tickets.internal') }}
      </label>
      <AppButton type="submit" variant="primary" :loading="pending" :disabled="!content.trim()">
        {{ t('tickets.send') }}
      </AppButton>
    </form>
    <ConfirmDialog
      :open="removing !== null"
      :title="t('tickets.deleteComment')"
      :body="t('tickets.confirmStatusBody')"
      @update:open="removing = null"
      @confirm="confirmDelete"
    />
  </section>
</template>

<style scoped>
h2 { margin: 0; font-size: 1.8rem; }
.note { border-top: 1px solid var(--line); padding-top: 0.8rem; }
.note.internal { background: var(--paper); padding: 0.8rem; }
.note header { display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap; }
.note p { white-space: pre-wrap; margin-top: 0.35rem; }
textarea { min-height: 6rem; border: 1px solid var(--line); border-radius: var(--radius); padding: 0.7rem; background: var(--ivory); }
.check { display: flex; gap: 0.45rem; align-items: center; }
.banner { color: var(--terracotta-ink); }
</style>
