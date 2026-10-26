<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'

const { t } = useI18n()
</script>

<template>
  <div class="page">
    <PageHeader :title="t('notFound.title')" :description="t('notFound.description')">
      <RouterLink class="btn btn-primary" :to="{ name: 'home' }">{{ t('notFound.back') }}</RouterLink>
    </PageHeader>
  </div>
</template>
