<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'
import { useSessionStore } from '@/stores/session'

const { t } = useI18n()
const session = useSessionStore()
</script>

<template>
  <div class="page">
    <PageHeader :title="t('home.title')" :description="t('home.description')" />
    <section class="panel stack">
      <p v-if="session.user">{{ t('home.greeting', { name: session.user.name }) }}</p>
      <p class="muted">{{ t('home.waiting') }}</p>
    </section>
  </div>
</template>
