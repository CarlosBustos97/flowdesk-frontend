<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { presentError } from '@/api/present-error'
import { getProject, setProjectStatus, type Project } from '@/features/admin/api'
import { projectActions, type ProjectAction } from '@/features/admin/project-actions'

const { t } = useI18n()
const route = useRoute()
const project = ref<Project | null>(null)
const error = ref('')
const notice = ref('')
const pending = ref(false)
const pendingAction = ref<ProjectAction | null>(null)

async function load() {
  error.value = ''
  try {
    project.value = await getProject(String(route.params.id))
  } catch (caught) {
    project.value = null
    error.value = presentError(caught, t).summary
  }
}

async function run() {
  if (!project.value || !pendingAction.value) return
  pending.value = true
  error.value = ''
  try {
    project.value = await setProjectStatus(project.value.id, pendingAction.value)
    notice.value = t('directory.saved')
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
    pendingAction.value = null
  }
}

watch(() => route.params.id, () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader
      :title="project?.name || t('nav.projects')"
      :description="project ? `${t(`directory.${project.status}`)} · ${t(`tickets.${project.priority}`)}` : ''"
    />
    <ErrorState v-if="error && !project" :title="error" @retry="load" />
    <template v-else-if="project">
      <p v-if="project.customer">{{ t('directory.customer') }}: {{ project.customer.name }}</p>
      <p v-if="project.description">{{ project.description }}</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="notice" role="status">{{ notice }}</p>
      <p v-if="projectActions(project.status).length === 0" class="muted">{{ t('directory.noProjectActions') }}</p>
      <div v-else class="cluster">
        <AppButton
          v-for="action in projectActions(project.status)"
          :key="action"
          :variant="action === 'cancel' ? 'danger' : 'primary'"
          :disabled="pending"
          @click="pendingAction = action"
        >
          {{ t(`directory.${action}`) }}
        </AppButton>
      </div>
    </template>
    <ConfirmDialog
      :open="pendingAction !== null"
      :title="t('directory.confirmTitle')"
      :body="pendingAction ? t(`directory.confirm.${pendingAction}`) : ''"
      @update:open="pendingAction = null"
      @confirm="run"
    />
  </div>
</template>
