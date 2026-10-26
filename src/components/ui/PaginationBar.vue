<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'

defineProps<{
  page: number
  totalPages: number
}>()

const emit = defineEmits<{
  change: [page: number]
}>()
</script>

<template>
  <nav class="pager" :aria-label="$t('common.pagination')">
    <AppButton :disabled="page <= 1" :aria-label="$t('common.previous')" @click="emit('change', page - 1)">
      <ChevronLeft :size="18" aria-hidden="true" />
    </AppButton>
    <p class="muted">{{ page }} / {{ totalPages || 1 }}</p>
    <AppButton
      :disabled="page >= totalPages"
      :aria-label="$t('common.next')"
      @click="emit('change', page + 1)"
    >
      <ChevronRight :size="18" aria-hidden="true" />
    </AppButton>
  </nav>
</template>
