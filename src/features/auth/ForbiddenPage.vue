<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'

const { t } = useI18n()
</script>

<template>
  <div class="page">
    <PageHeader :title="t('forbidden.title')" :description="t('forbidden.description')">
      <RouterLink class="btn btn-primary" :to="{ name: 'home' }">{{ t('forbidden.back') }}</RouterLink>
    </PageHeader>
  </div>
</template>
