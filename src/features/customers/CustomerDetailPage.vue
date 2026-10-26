<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { presentError } from '@/api/present-error'
import { getCustomer, setCustomerActive, updateCustomer, type Customer } from '@/features/admin/api'

const { t } = useI18n()
const route = useRoute()
const customer = ref<Customer | null>(null)
const error = ref('')
const notice = ref('')
const pending = ref(false)
const confirmOpen = ref(false)
const form = reactive({ name: '', email: '', phone: '', company: '', address: '', notes: '' })

function fill(row: Customer) {
  form.name = row.name
  form.email = row.email ?? ''
  form.phone = row.phone ?? ''
  form.company = row.company ?? ''
  form.address = row.address ?? ''
  form.notes = row.notes ?? ''
}

async function load() {
  error.value = ''
  notice.value = ''
  const id = String(route.params.id)
  try {
    customer.value = await getCustomer(id)
    fill(customer.value)
  } catch (caught) {
    customer.value = null
    error.value = presentError(caught, t).summary
  }
}

async function save() {
  if (!customer.value) return
  pending.value = true
  notice.value = ''
  error.value = ''
  try {
    const body: Parameters<typeof updateCustomer>[1] = { name: form.name.trim() }
    const email = form.email.trim()
    const phone = form.phone.trim()
    const company = form.company.trim()
    const address = form.address.trim()
    const notes = form.notes.trim()
    if (email) body.email = email
    if (phone) body.phone = phone
    if (company) body.company = company
    if (address) body.address = address
    if (notes) body.notes = notes
    customer.value = await updateCustomer(customer.value.id, body)
    fill(customer.value)
    notice.value = t('directory.saved')
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function toggle() {
  if (!customer.value) return
  pending.value = true
  error.value = ''
  try {
    const next = customer.value.status !== 'ACTIVE'
    customer.value = await setCustomerActive(customer.value.id, next)
    fill(customer.value)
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
    <PageHeader :title="customer?.name || t('nav.customers')" :description="customer ? t(`directory.${customer.status}`) : ''" />
    <ErrorState v-if="error && !customer" :title="error" @retry="load" />
    <form v-else-if="customer" class="stack" @submit.prevent="save">
      <div class="form-grid">
        <AppField :label="t('directory.name')" for-id="edit-name">
          <input id="edit-name" v-model="form.name" required minlength="2" maxlength="100" />
        </AppField>
        <AppField :label="t('directory.company')" for-id="edit-company">
          <input id="edit-company" v-model="form.company" maxlength="100" />
        </AppField>
        <AppField :label="t('directory.email')" for-id="edit-email">
          <input id="edit-email" v-model="form.email" type="email" />
        </AppField>
        <AppField :label="t('directory.phone')" for-id="edit-phone" :hint="t('directory.phoneHint')">
          <input id="edit-phone" v-model="form.phone" maxlength="15" />
        </AppField>
        <AppField :label="t('directory.address')" for-id="edit-address">
          <input id="edit-address" v-model="form.address" maxlength="200" />
        </AppField>
        <AppField :label="t('directory.notes')" for-id="edit-notes">
          <textarea id="edit-notes" v-model="form.notes" maxlength="200" rows="3" />
        </AppField>
      </div>
      <p class="muted">{{ t('directory.omitHint') }}</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="notice" role="status">{{ notice }}</p>
      <div class="cluster">
        <AppButton type="submit" variant="primary" :loading="pending" :disabled="pending">{{ t('directory.save') }}</AppButton>
        <AppButton type="button" :disabled="pending" @click="confirmOpen = true">
          {{ customer.status === 'ACTIVE' ? t('directory.deactivate') : t('directory.enable') }}
        </AppButton>
      </div>
    </form>
    <ConfirmDialog
      v-model:open="confirmOpen"
      :title="t('directory.confirmTitle')"
      :body="customer?.status === 'ACTIVE' ? t('directory.confirmDeactivate') : t('directory.confirmEnable')"
      @confirm="toggle"
    />
  </div>
</template>

<style scoped>
.form-grid { display: grid; gap: 0.8rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
</style>
