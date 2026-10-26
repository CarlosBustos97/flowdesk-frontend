export const projectStatuses = ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'] as const

export type ProjectStatus = (typeof projectStatuses)[number]
export type ProjectAction = 'activate' | 'hold' | 'complete' | 'cancel'

export function projectActions(status: ProjectStatus): ProjectAction[] {
  if (status === 'PLANNED') return ['activate', 'cancel']
  if (status === 'ACTIVE') return ['hold', 'complete', 'cancel']
  if (status === 'ON_HOLD') return ['activate', 'complete', 'cancel']
  return []
}
