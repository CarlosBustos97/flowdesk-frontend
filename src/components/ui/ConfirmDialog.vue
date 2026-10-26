<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'

defineProps<{
  title: string
  body: string
}>()

const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{
  confirm: []
}>()

function close() {
  open.value = false
}

function confirm() {
  emit('confirm')
  open.value = false
}
</script>

<template>
  <div v-if="open" class="dialog-backdrop" @click.self="close">
    <div class="dialog" role="dialog" aria-modal="true" :aria-label="title">
      <h2>{{ title }}</h2>
      <p>{{ body }}</p>
      <div class="cluster" style="margin-top: 1rem">
        <AppButton variant="danger" @click="confirm">{{ $t('common.confirm') }}</AppButton>
        <AppButton @click="close">{{ $t('common.cancel') }}</AppButton>
      </div>
    </div>
  </div>
</template>
