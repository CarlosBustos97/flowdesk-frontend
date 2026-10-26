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
import { disableMember, getMember, updateMember, type Member, type MemberStatus } from '@/features/admin/api'

const statuses: MemberStatus[] = ['INVITED', 'ACTIVE', 'INACTIVE', 'SUSPENDED']
const { t } = useI18n()
const route = useRoute()
const member = ref<Member | null>(null)
const error = ref('')
const notice = ref('')
const pending = ref(false)
const confirmOpen = ref(false)
const form = reactive({ name: '', email: '', status: 'ACTIVE' as MemberStatus, roleId: '' })

async function load() {
  error.value = ''
  try {
    member.value = await getMember(String(route.params.id))
    form.name = member.value.name
    form.email = member.value.email
    form.status = member.value.status
    form.roleId = ''
  } catch (caught) {
    member.value = null
    error.value = presentError(caught, t).summary
  }
}

async function save() {
  if (!member.value) return
  pending.value = true
  error.value = ''
  notice.value = ''
  try {
    member.value = await updateMember(member.value.id, {
      name: form.name.trim(),
      email: form.email.trim(),
      status: form.status,
      ...(form.roleId.trim() ? { roleId: form.roleId.trim() } : {}),
    })
    form.roleId = ''
    notice.value = t('directory.saved')
  } catch (caught) {
    error.value = presentError(caught, t).summary
  } finally {
    pending.value = false
  }
}

async function disable() {
  if (!member.value) return
  pending.value = true
  error.value = ''
  try {
    member.value = await disableMember(member.value.id)
    form.status = member.value.status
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
    <PageHeader :title="member?.name || t('nav.users')" :description="t('directory.roleMissing')" />
    <ErrorState v-if="error && !member" :title="error" @retry="load" />
    <form v-else-if="member" class="stack" @submit.prevent="save">
      <div class="form-grid">
        <AppField :label="t('directory.name')" for-id="user-name">
          <input id="user-name" v-model="form.name" required minlength="2" maxlength="100" />
        </AppField>
        <AppField :label="t('directory.email')" for-id="user-email">
          <input id="user-email" v-model="form.email" type="email" required />
        </AppField>
        <AppField :label="t('directory.status')" for-id="user-status">
          <select id="user-status" v-model="form.status">
            <option v-for="status in statuses" :key="status" :value="status">{{ t(`directory.${status}`) }}</option>
          </select>
        </AppField>
        <AppField :label="t('directory.role')" for-id="user-role" :hint="t('directory.roleHint')">
          <input id="user-role" v-model="form.roleId" />
        </AppField>
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="notice" role="status">{{ notice }}</p>
      <div class="cluster">
        <AppButton type="submit" variant="primary" :loading="pending" :disabled="pending">{{ t('directory.save') }}</AppButton>
        <AppButton type="button" variant="danger" :disabled="pending" @click="confirmOpen = true">{{ t('directory.disable') }}</AppButton>
      </div>
    </form>
    <ConfirmDialog
      v-model:open="confirmOpen"
      :title="t('directory.confirmTitle')"
      :body="t('directory.confirmDisable')"
      @confirm="disable"
    />
  </div>
</template>

<style scoped>
.form-grid { display: grid; gap: 0.8rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
</style>
