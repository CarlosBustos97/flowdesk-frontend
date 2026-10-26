import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { apiRequest } from '@/api/client'
import {
  classifyProbeError,
  probeTargets,
  type AccessSection,
  type ProbeStatus,
} from '@/app/access'
import { registerReset } from '@/stores/reset'

function emptyStatus(): Record<AccessSection, ProbeStatus> {
  return {
    tickets: 'unknown',
    customers: 'unknown',
    projects: 'unknown',
    users: 'unknown',
    categories: 'unknown',
    slaPolicies: 'unknown',
    slaCalendars: 'unknown',
    workflows: 'unknown',
    reports: 'unknown',
    audit: 'unknown',
    apiKeys: 'unknown',
    notifications: 'unknown',
  }
}

export const useAccessStore = defineStore('access', () => {
  const sections = ref<Record<AccessSection, ProbeStatus>>(emptyStatus())
  const ready = ref(false)
  const loading = ref(false)
  let current: Promise<void> | null = null

  const hasProbeError = computed(() => Object.values(sections.value).includes('error'))

  function isForbidden(section: AccessSection) {
    return sections.value[section] === 'forbidden'
  }

  function canSeeSla() {
    return !(isForbidden('slaPolicies') && isForbidden('slaCalendars'))
  }

  async function load() {
    if (current) return current
    current = run().finally(() => {
      current = null
    })
    return current
  }

  async function run() {
    loading.value = true
    const next = emptyStatus()
    let expired = false
    try {
      await Promise.all(
        (Object.keys(probeTargets) as AccessSection[]).map(async (section) => {
          const target = probeTargets[section]
          try {
            await apiRequest(target.path, { query: target.query })
            next[section] = 'allowed'
          } catch (error) {
            const result = classifyProbeError(error)
            if (result === 'expired') throw error
            next[section] = result
          }
        }),
      )
    } catch (error) {
      if (classifyProbeError(error) === 'expired') expired = true
      else throw error
    } finally {
      loading.value = false
    }
    if (expired) return
    sections.value = next
    ready.value = true
  }

  function reset() {
    sections.value = emptyStatus()
    ready.value = false
    loading.value = false
    current = null
  }

  registerReset(reset)

  return { sections, ready, loading, hasProbeError, isForbidden, canSeeSla, load, reset }
})
