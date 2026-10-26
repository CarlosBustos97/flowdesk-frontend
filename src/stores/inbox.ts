import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiRequest } from '@/api/client'
import { registerReset } from '@/stores/reset'

export const useInboxStore = defineStore('inbox', () => {
  const count = ref<number | null>(null)

  async function refresh() {
    const data = await apiRequest<{ count: number }>('/notifications/count-unread')
    count.value = data.count
  }

  function reset() {
    count.value = null
  }

  registerReset(reset)
  return { count, refresh, reset }
})
