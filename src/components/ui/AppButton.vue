<script setup lang="ts">
defineProps<{
  type?: 'button' | 'submit'
  variant?: 'primary' | 'quiet' | 'danger' | 'text'
  disabled?: boolean
  loading?: boolean
}>()
</script>

<template>
  <button
    :type="type ?? 'button'"
    class="btn"
    :class="`btn-${variant ?? 'quiet'}`"
    :disabled="disabled || loading"
  >
    <slot />
  </button>
</template>
