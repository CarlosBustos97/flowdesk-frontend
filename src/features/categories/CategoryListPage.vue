<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { presentError } from '@/api/present-error'
import { useSessionStore } from '@/stores/session'
import { createCategory, listCategories, setCategoryActive, updateCategory, type Category } from '@/features/admin/api'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const rows = ref<Category[]>([])
const error = ref('')
const formError = ref('')
const pending = ref(false)
const form = ref({ name: '', description: '' })
const drafts = ref<Record<string, string>>({})

const active = () => route.query.active !== '0'

async function load() {
  error.value = ''
  try {
    const result = await listCategories(active())
    rows.value = result.ticketCategories
    drafts.value = Object.fromEntries(result.ticketCategories.map((row) => [row.id, row.name]))
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

async function submit() {
  formError.value = ''
  if (!session.user || form.value.name.trim().length < 1) {
    formError.value = t('common.required')
    return
  }
  pending.value = true
  try {
    await createCategory({
      organizationId: session.user.organizationId,
      name: form.value.name.trim(),
      ...(form.value.description.trim() ? { description: form.value.description.trim() } : {}),
    })
    form.value = { name: '', description: '' }
    if (!active()) await router.replace({ name: 'categories', query: { active: '1' } })
    else await load()
  } catch (caught) {
    formError.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function rename(row: Category) {
  const name = drafts.value[row.id]?.trim()
  if (!name) return
  error.value = ''
  try {
    const updated = await updateCategory(row.id, { name })
    rows.value = rows.value.map((item) => (item.id === row.id ? updated : item))
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

async function toggle(row: Category) {
  error.value = ''
  try {
    await setCategoryActive(row.id, !row.isActive)
    await load()
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

watch(() => route.query.active, () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader :title="t('nav.categories')" :description="t('directory.categoriesLead')" />
    <div class="cluster">
      <AppButton :variant="active() ? 'primary' : 'quiet'" @click="router.replace({ name: 'categories', query: { active: '1' } })">{{ t('directory.showActive') }}</AppButton>
      <AppButton :variant="active() ? 'quiet' : 'primary'" @click="router.replace({ name: 'categories', query: { active: '0' } })">{{ t('directory.showInactive') }}</AppButton>
    </div>
    <p class="muted">{{ t('directory.activeFilterNote') }}</p>
    <form class="stack" @submit.prevent="submit">
      <div class="form-grid">
        <AppField :label="t('directory.name')" for-id="category-name">
          <input id="category-name" v-model="form.name" required maxlength="100" />
        </AppField>
        <AppField :label="t('directory.description')" for-id="category-description">
          <input id="category-description" v-model="form.description" maxlength="2000" />
        </AppField>
      </div>
      <p v-if="formError" class="error" role="alert">{{ formError }}</p>
      <AppButton type="submit" variant="primary" :loading="pending" :disabled="pending">{{ t('directory.create') }}</AppButton>
    </form>
    <ErrorState v-if="error" :title="error" @retry="load" />
    <EmptyState v-else-if="rows.length === 0" :title="t('directory.empty')" description="" />
    <ul v-else class="rows">
      <li v-for="row in rows" :key="row.id">
        <input v-model="drafts[row.id]" :aria-label="t('directory.name')" maxlength="100" />
        <span>{{ row.isActive ? t('directory.ACTIVE') : t('directory.INACTIVE') }}</span>
        <AppButton @click="rename(row)">{{ t('directory.save') }}</AppButton>
        <AppButton @click="toggle(row)">{{ row.isActive ? t('directory.deactivate') : t('directory.activate') }}</AppButton>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.form-grid { display: grid; gap: 0.8rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); margin-bottom: 1rem; }
.stack { margin: 1rem 0 1.5rem; }
.rows { list-style: none; margin: 0; padding: 0; }
.rows li { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; padding: 0.7rem 0; border-bottom: 1px solid var(--line); }
.rows input { flex: 1 1 12rem; }
</style>
