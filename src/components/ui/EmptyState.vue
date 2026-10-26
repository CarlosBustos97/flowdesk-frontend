<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <section class="empty">
    <h2>{{ title }}</h2>
    <p class="muted">{{ description }}</p>
    <div class="cluster" style="margin-top: 1rem">
      <slot />
    </div>
  </section>
</template>
