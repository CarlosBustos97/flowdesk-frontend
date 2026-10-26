import { describe, expect, it } from 'vitest'
import { actionsFor } from '@/features/tickets/model'

describe('transiciones de ticket', () => {
  it('solo ofrece los cambios que la API acepta', () => {
    expect(actionsFor('OPEN')).toEqual(['start', 'resolve'])
    expect(actionsFor('IN_PROGRESS')).toEqual(['pending', 'resolve'])
    expect(actionsFor('WAITING_CUSTOMER')).toEqual(['start'])
    expect(actionsFor('RESOLVED')).toEqual(['reopen', 'close'])
    expect(actionsFor('CLOSED')).toEqual([])
  })
})
