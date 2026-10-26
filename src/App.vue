<script setup lang="ts">
import { watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import ToastHost from '@/components/ui/ToastHost.vue'
import { i18n } from '@/i18n'

const route = useRoute()

watch(
  () => i18n.global.locale.value,
  () => {
    const titleKey = route.meta.titleKey
    const section = typeof titleKey === 'string' ? i18n.global.t(titleKey) : 'FlowDesk'
    document.title = `${section} · FlowDesk`
  },
)
</script>

<template>
  <RouterView />
  <ToastHost />
</template>
