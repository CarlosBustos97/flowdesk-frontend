<script setup lang="ts">
import { useToastStore } from '@/stores/toasts'

const toasts = useToastStore()
</script>

<template>
  <div class="toast-host" aria-live="polite">
    <article v-for="item in toasts.items" :key="item.id" class="toast" :class="`toast-${item.tone}`">
      <p>{{ item.text }}</p>
      <button type="button" class="btn btn-text" @click="toasts.dismiss(item.id)">
        {{ $t('common.close') }}
      </button>
    </article>
  </div>
</template>
