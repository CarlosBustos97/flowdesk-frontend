import { describe, expect, it } from 'vitest'
import { projectActions } from '@/features/admin/project-actions'

describe('project actions', () => {
  it('follows the transitions the project service accepts', () => {
    expect(projectActions('PLANNED')).toEqual(['activate', 'cancel'])
    expect(projectActions('ACTIVE')).toEqual(['hold', 'complete', 'cancel'])
    expect(projectActions('ON_HOLD')).toEqual(['activate', 'complete', 'cancel'])
    expect(projectActions('COMPLETED')).toEqual([])
    expect(projectActions('CANCELLED')).toEqual([])
  })
})
