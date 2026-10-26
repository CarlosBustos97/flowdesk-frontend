<script setup lang="ts">
defineProps<{
  label: string
  forId: string
  error?: string
  hint?: string
}>()
</script>

<template>
  <div class="field">
    <label :for="forId">{{ label }}</label>
    <slot />
    <p v-if="hint && !error" class="hint">{{ hint }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </div>
</template>
