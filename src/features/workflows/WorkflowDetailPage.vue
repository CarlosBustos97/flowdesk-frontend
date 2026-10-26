<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import { presentError } from '@/api/present-error'
import { useFormat } from '@/composables/useFormat'
import { getWorkflow, setWorkflowActive, type WorkflowDetail } from '@/features/desk/api'

const { t } = useI18n()
const route = useRoute()
const { formatDate } = useFormat()
const workflow = ref<WorkflowDetail | null>(null)
const error = ref('')
const notice = ref('')
const pending = ref(false)

function label(key: string) {
  return t(`desk.${key}`)
}

async function load() {
  error.value = ''
  try {
    workflow.value = await getWorkflow(String(route.params.id))
  } catch (caught) {
    workflow.value = null
    error.value = presentError(caught, t).summary
  }
}

async function toggle() {
  if (!workflow.value) return
  pending.value = true
  error.value = ''
  try {
    workflow.value = await setWorkflowActive(workflow.value.id, !workflow.value.isActive)
    notice.value = t('directory.saved')
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

watch(() => route.params.id, () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader :title="workflow?.name || t('nav.workflows')" :description="workflow ? label(workflow.triggerEvent) : ''" />
    <ErrorState v-if="error && !workflow" :title="error" @retry="load" />
    <template v-else-if="workflow">
      <p>{{ workflow.isActive ? t('directory.ACTIVE') : t('directory.INACTIVE') }}</p>
      <h2>{{ t('desk.condition') }}</h2>
      <p v-if="workflow.conditions.length === 0" class="muted">{{ t('desk.noCondition') }}</p>
      <ul v-else>
        <li v-for="(condition, index) in workflow.conditions" :key="index">
          {{ label(condition.field) }} · {{ label(condition.operator) }} · {{ condition.value }}
        </li>
      </ul>
      <h2>{{ t('desk.action') }}</h2>
      <ul>
        <li v-for="(action, index) in workflow.actions" :key="index">
          {{ label(action.type) }} · {{ JSON.stringify(action.configuration) }}
        </li>
      </ul>
      <h2>{{ t('desk.executions') }}</h2>
      <p v-if="workflow.executions.length === 0" class="muted">{{ t('desk.executionEmpty') }}</p>
      <ul v-else>
        <li v-for="execution in workflow.executions" :key="execution.id">
          <span>{{ label(execution.status) }}</span>
          <span v-if="execution.error">{{ execution.error }}</span>
          <time>{{ formatDate(execution.createdAt) }}</time>
        </li>
      </ul>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="notice" role="status">{{ notice }}</p>
      <AppButton :disabled="pending" @click="toggle">
        {{ workflow.isActive ? t('directory.deactivate') : t('directory.activate') }}
      </AppButton>
    </template>
  </div>
</template>

<style scoped>
h2 { font-size: 1.5rem; margin: 1.2rem 0 0.4rem; }
ul { list-style: none; margin: 0 0 0.6rem; padding: 0; }
li { padding: 0.45rem 0; border-bottom: 1px solid var(--line); }
</style>
