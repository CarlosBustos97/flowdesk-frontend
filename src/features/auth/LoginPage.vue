<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import { presentError } from '@/api/present-error'
import { releaseUnauthorized } from '@/api/http'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const router = useRouter()
const route = useRoute()
const { t } = useI18n()

const form = reactive({
  organizationSlug: '',
  email: '',
  password: '',
})
const errors = reactive({
  organizationSlug: '',
  email: '',
  password: '',
})
const pending = ref(false)
const formError = ref('')

onMounted(() => {
  releaseUnauthorized()
})

function validate() {
  errors.organizationSlug = checkLength(form.organizationSlug.trim(), 1, 150)
  errors.email = checkEmail(form.email.trim())
  errors.password = checkLength(form.password, 8, 100)
  return !errors.organizationSlug && !errors.email && !errors.password
}

function checkLength(value: string, min: number, max: number) {
  if (!value) return t('common.required')
  if (value.length < min) return t('common.tooShort', { min })
  if (value.length > max) return t('common.tooLong', { max })
  return ''
}

function checkEmail(value: string) {
  const length = checkLength(value, 5, 255)
  if (length) return length
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return t('common.email')
  return ''
}

async function submit() {
  formError.value = ''
  if (!validate() || pending.value) return
  pending.value = true
  try {
    await session.login(form.email.trim(), form.password, form.organizationSlug.trim())
    const requested = route.query.redirect
    const redirect =
      typeof requested === 'string' && requested.startsWith('/') && !requested.startsWith('//')
        ? requested
        : '/'
    await router.push(redirect)
  } catch (error) {
    const presented = presentError(error, t, 'login')
    formError.value = presented.summary
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <form class="login" @submit.prevent="submit">
    <p v-if="route.query.reason === 'expired'" class="banner" role="status">{{ t('auth.expired') }}</p>
    <h1>{{ t('auth.loginTitle') }}</h1>
    <p class="muted">{{ t('auth.loginLead') }}</p>
    <AppField
      :label="t('auth.organization')"
      for-id="organization"
      :error="errors.organizationSlug"
      :hint="t('auth.organizationHint')"
    >
      <input id="organization" v-model="form.organizationSlug" name="organization" autocomplete="organization" required />
    </AppField>
    <AppField :label="t('auth.email')" for-id="email" :error="errors.email">
      <input id="email" v-model="form.email" name="email" type="email" autocomplete="username" required />
    </AppField>
    <AppField :label="t('auth.password')" for-id="password" :error="errors.password">
      <input
        id="password"
        v-model="form.password"
        name="password"
        type="password"
        autocomplete="current-password"
        required
      />
    </AppField>
    <p v-if="formError" class="error" role="alert">{{ formError }}</p>
    <AppButton type="submit" variant="primary" :loading="pending">
      {{ pending ? t('auth.submitting') : t('auth.submit') }}
    </AppButton>
  </form>
</template>

<style scoped>
.login {
  display: grid;
  gap: 0.95rem;
  width: min(100%, 28rem);
  margin: 0 auto;
}

h1 {
  margin: 0;
  font-size: clamp(2.2rem, 4vw, 3.2rem);
}

.banner,
.error {
  margin: 0;
  padding: 0.7rem 0.8rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--danger-wash);
  color: var(--terracotta-ink);
}
</style>
