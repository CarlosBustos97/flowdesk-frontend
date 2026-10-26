<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { presentError } from '@/api/present-error'
import { useSessionStore } from '@/stores/session'

const { t } = useI18n()
const session = useSessionStore()
const error = ref('')
const notice = ref('')
const pending = ref(false)

async function refresh() {
  pending.value = true
  error.value = ''
  notice.value = ''
  try {
    await session.restore()
    notice.value = t('directory.saved')
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="page">
    <PageHeader :title="t('auth.profile')" :description="t('desk.profileLead')" />
    <dl v-if="session.user">
      <div><dt>{{ t('directory.name') }}</dt><dd>{{ session.user.name }}</dd></div>
      <div><dt>{{ t('directory.email') }}</dt><dd>{{ session.user.email }}</dd></div>
      <div><dt>{{ t('desk.organization') }}</dt><dd>{{ session.user.organizationId }}</dd></div>
    </dl>
    <p class="muted">{{ t('desk.noPassword') }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="notice" role="status">{{ notice }}</p>
    <AppButton :loading="pending" :disabled="pending" @click="refresh">{{ t('desk.refreshProfile') }}</AppButton>
  </div>
</template>

<style scoped>
dl { margin: 0 0 1rem; }
div { display: grid; grid-template-columns: 10rem 1fr; gap: 1rem; padding: 0.6rem 0; border-bottom: 1px solid var(--line); }
dt { color: var(--muted); }
dd { margin: 0; }
</style>
