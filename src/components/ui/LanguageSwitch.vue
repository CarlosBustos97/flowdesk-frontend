<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { LOCALES, type Locale } from '@/i18n/catalog'
import { i18n, setLocale } from '@/i18n'

const { t } = useI18n()
const current = computed(() => i18n.global.locale.value as Locale)
const announced = ref('')

function choose(locale: Locale) {
  setLocale(locale)
  announced.value = t('language.changed', { language: t(`language.${locale}`) })
}
</script>

<template>
  <div class="lang-switch" role="group" :aria-label="t('language.label')">
    <button
      v-for="locale in LOCALES"
      :key="locale"
      type="button"
      :aria-pressed="current === locale"
      @click="choose(locale)"
    >
      {{ t(`language.${locale}`) }}
    </button>
  </div>
  <span class="sr-only" aria-live="polite">{{ announced }}</span>
</template>
