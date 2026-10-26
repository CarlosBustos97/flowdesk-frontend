<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/ui/PageHeader.vue'

const { t } = useI18n()
</script>

<template>
  <div class="page">
    <PageHeader :title="t('pending.title')" :description="t('pending.description')" />
  </div>
</template>
