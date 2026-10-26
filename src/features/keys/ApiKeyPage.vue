<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { presentError } from '@/api/present-error'
import { useFormat } from '@/composables/useFormat'
import { useSessionStore } from '@/stores/session'
import { permissionScopes, type PermissionScope } from '@/features/keys/scopes'
import { createApiKey, listApiKeys, revokeApiKey, type ApiKeyRow } from '@/features/desk/api'
import type { Pagination } from '@/features/tickets/model'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const { formatDate } = useFormat()

const rows = ref<ApiKeyRow[]>([])
const pagination = ref<Pagination | null>(null)
const error = ref('')
const formError = ref('')
const pending = ref(false)
const secret = ref('')
const name = ref('')
const expires = ref('')
const selected = ref<PermissionScope[]>([])
const revoking = ref<ApiKeyRow | null>(null)

async function load() {
  error.value = ''
  try {
    const result = await listApiKeys(Number(route.query.page) || 1)
    rows.value = result.apiKeys
    pagination.value = result.pagination
  } catch (caught) {
    error.value = presentError(caught, t).summary
  }
}

function toggle(scope: PermissionScope, checked: boolean) {
  selected.value = checked ? [...selected.value, scope] : selected.value.filter((item) => item !== scope)
}

async function submit() {
  formError.value = ''
  if (!session.user || !name.value.trim() || selected.value.length === 0) {
    formError.value = t('common.required')
    return
  }
  pending.value = true
  secret.value = ''
  try {
    const created = await createApiKey({
      organizationId: session.user.organizationId,
      name: name.value.trim(),
      scopes: selected.value,
      ...(expires.value ? { expiresAt: new Date(expires.value).toISOString() } : {}),
    })
    secret.value = created.secret
    name.value = ''
    selected.value = []
    expires.value = ''
    await load()
  } catch (caught) {
    formError.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function revoke() {
  if (!revoking.value) return
  const id = revoking.value.id
  pending.value = true
  error.value = ''
  try {
    const updated = await revokeApiKey(id)
    rows.value = rows.value.map((row) => (row.id === id ? updated : row))
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
    revoking.value = null
  }
}

watch(() => route.query.page, () => void load(), { immediate: true })
</script>

<template>
  <div class="page">
    <PageHeader :title="t('nav.apiKeys')" :description="t('desk.keysLead')" />
    <form class="stack" @submit.prevent="submit">
      <AppField :label="t('directory.name')" for-id="key-name">
        <input id="key-name" v-model="name" required maxlength="100" />
      </AppField>
      <AppField :label="t('desk.expires')" for-id="key-expires">
        <input id="key-expires" v-model="expires" type="datetime-local" />
      </AppField>
      <fieldset>
        <legend>{{ t('desk.scopes') }}</legend>
        <label v-for="scope in permissionScopes" :key="scope">
          <input
            type="checkbox"
            :checked="selected.includes(scope)"
            @change="toggle(scope, ($event.target as HTMLInputElement).checked)"
          />
          {{ scope }}
        </label>
      </fieldset>
      <p v-if="formError" class="error" role="alert">{{ formError }}</p>
      <AppButton type="submit" variant="primary" :loading="pending" :disabled="pending">{{ t('directory.create') }}</AppButton>
    </form>
    <section v-if="secret" class="secret" role="alert">
      <p>{{ t('desk.secretOnce') }}</p>
      <input readonly :value="secret" @focus="($event.target as HTMLInputElement).select()" />
      <AppButton @click="secret = ''">{{ t('desk.dismiss') }}</AppButton>
    </section>
    <ErrorState v-if="error" :title="error" @retry="load" />
    <EmptyState v-else-if="rows.length === 0" :title="t('desk.empty')" description="" />
    <ul v-else>
      <li v-for="row in rows" :key="row.id">
        <div>
          <strong>{{ row.name }}</strong>
          <p>{{ row.keyPrefix }} · {{ row.scopes.join(', ') }}</p>
          <p class="muted">
            {{ row.expiresAt ? formatDate(row.expiresAt) : t('desk.noExpiry') }}
            <template v-if="row.revokedAt"> · {{ t('desk.revoked') }}</template>
          </p>
        </div>
        <AppButton v-if="!row.revokedAt" variant="danger" :disabled="pending" @click="revoking = row">{{ t('desk.revoke') }}</AppButton>
      </li>
    </ul>
    <PaginationBar
      v-if="pagination"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      @change="router.push({ name: 'apiKeys', query: { page: $event } })"
    />
    <ConfirmDialog
      :open="revoking !== null"
      :title="t('directory.confirmTitle')"
      :body="t('desk.confirmRevoke')"
      @update:open="revoking = null"
      @confirm="revoke"
    />
  </div>
</template>

<style scoped>
.stack, fieldset { display: grid; gap: 0.7rem; }
fieldset { max-height: 16rem; overflow: auto; border: 1px solid var(--line); padding: 0.8rem; margin: 0.8rem 0; }
label { display: flex; gap: 0.5rem; align-items: center; }
.secret { margin: 1rem 0; padding: 1rem; border: 1px solid var(--terracotta); }
.secret input { width: 100%; }
ul { list-style: none; margin: 1rem 0 0; padding: 0; }
li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.8rem 0; border-bottom: 1px solid var(--line); }
</style>
