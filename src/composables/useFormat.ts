import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

export function useFormat() {
  const { locale } = useI18n()

  const dateTime = computed(
    () => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'short' }),
  )
  const number = computed(() => new Intl.NumberFormat(locale.value))
  const byteSize = computed(() => new Intl.NumberFormat(locale.value, { style: 'unit', unit: 'byte', maximumFractionDigits: 0 }))
  const kiloSize = computed(() => new Intl.NumberFormat(locale.value, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 }))
  const megaSize = computed(() => new Intl.NumberFormat(locale.value, { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 }))

  function formatDate(value: string | null | undefined) {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return dateTime.value.format(date)
  }

  function formatNumber(value: number) {
    return number.value.format(value)
  }

  function formatBytes(value: number) {
    if (value >= 1024 * 1024) return megaSize.value.format(value / (1024 * 1024))
    if (value >= 1024) return kiloSize.value.format(value / 1024)
    return byteSize.value.format(value)
  }

  return { formatDate, formatNumber, formatBytes }
}
