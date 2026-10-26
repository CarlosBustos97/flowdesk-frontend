<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'

defineProps<{
  title: string
  description?: string
}>()

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <section class="error-block" role="alert">
    <h2>{{ title }}</h2>
    <p v-if="description" class="muted">{{ description }}</p>
    <div class="cluster" style="margin-top: 1rem">
      <AppButton variant="primary" @click="emit('retry')">{{ $t('common.retry') }}</AppButton>
    </div>
  </section>
</template>
