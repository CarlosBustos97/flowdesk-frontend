import { defineStore } from 'pinia'
import { ref } from 'vue'
import { registerReset } from '@/stores/reset'

export type ToastTone = 'ok' | 'error'

export type ToastItem = {
  id: number
  tone: ToastTone
  text: string
}

export const useToastStore = defineStore('toasts', () => {
  const items = ref<ToastItem[]>([])
  let nextId = 1

  function push(tone: ToastTone, text: string) {
    const id = nextId++
    items.value = [...items.value, { id, tone, text }]
    window.setTimeout(() => dismiss(id), 5200)
  }

  function dismiss(id: number) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  function clear() {
    items.value = []
  }

  registerReset(clear)

  return { items, push, dismiss, clear }
})
