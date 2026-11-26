import { describe, expect, it } from 'vitest'
import type { Entry, EntryStatus } from './entry'
import { entryDetailsAction, entryEditAction } from './entryDetails'

const entry = (kind: Entry['kind'], status: EntryStatus, retry = false): Entry => ({
  id: 'entry',
  kind,
  startTime: 'Now',
  retry,
  status
})

describe('Entry details', () => {
  it('a Running Run and a Running Wake with Retry can be stopped', () => {
    expect(entryDetailsAction(entry('Run', 'Running'))).toBe('Stop')
    expect(entryDetailsAction(entry('Wake', 'Running', true))).toBe('Stop')
  })

  it('a Running Wake without Retry has neither Stop nor Remove', () => {
    expect(entryDetailsAction(entry('Wake', 'Running'))).toBeUndefined()
  })

  it.each<EntryStatus>(['Waiting', 'Done', 'Limit reached', 'Stopped', 'Failed'])('a %s Entry can be removed', (status) => {
    expect(entryDetailsAction(entry('Run', status))).toBe('Remove')
    expect(entryDetailsAction(entry('Wake', status, true))).toBe('Remove')
  })

  it('a Waiting Entry is edited and saved, and a finished one is edited and added again', () => {
    expect(entryEditAction(entry('Run', 'Waiting'))).toBe('Save')
    expect(entryEditAction(entry('Run', 'Stopped'))).toBe('Add')
    expect(entryEditAction(entry('Wake', 'Failed'))).toBe('Add')
    expect(entryEditAction(entry('Run', 'Done'))).toBe('Add')
  })

  it('a Running Entry cannot be edited', () => {
    expect(entryEditAction(entry('Run', 'Running'))).toBeUndefined()
  })
})
