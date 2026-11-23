import { describe, expect, it } from 'vitest'
import type { Entry, EntryStatus } from './entry'
import { scheduleEntries } from './schedule'

const now = new Date('2026-11-21T12:50:00')

let nextId = 0
const entry = (startAt: string, status: EntryStatus = 'Waiting', fields: Partial<Entry> = {}): Entry => ({
  id: `entry-${nextId++}`,
  kind: 'Run',
  startTime: startAt === 'Now' ? 'Now' : { at: new Date(startAt).toISOString() },
  retry: false,
  status,
  ...fields
})
const ids = (entries: Entry[]) => entries.map((each) => each.id)

describe('Schedule', () => {
  it('lists the Entries in Start time order', () => {
    const late = entry('2026-11-21T15:05:00')
    const early = entry('2026-11-21T12:30:00', 'Running')
    const tomorrow = entry('2026-11-22T05:00:00')
    const middle = entry('2026-11-21T15:00:00', 'Waiting', { kind: 'Wake' })

    expect(ids(scheduleEntries([tomorrow, late, early, middle], now))).toEqual([early.id, middle.id, late.id, tomorrow.id])
  })

  it('keeps the order they were added for the same Start time', () => {
    const first = entry('2026-11-21T15:00:00')
    const second = entry('2026-11-21T15:00:00')
    const third = entry('2026-11-21T15:00:00')

    expect(ids(scheduleEntries([first, second, third], now))).toEqual([first.id, second.id, third.id])
  })

  it('places an Entry with Start time Now at the moment it was added', () => {
    const before = entry('2026-11-21T12:00:00')
    const addedNow = entry('Now', 'Running', { addedAt: new Date('2026-11-21T12:10:00').toISOString() })
    const after = entry('2026-11-21T12:20:00')

    expect(ids(scheduleEntries([after, addedNow, before], now))).toEqual([before.id, addedNow.id, after.id])
  })

  it('leaves out finished Entries', () => {
    const waiting = entry('2026-11-21T15:00:00')
    const running = entry('2026-11-21T12:30:00', 'Running')
    const finished = (['Done', 'Limit reached', 'Stopped', 'Failed'] as const).map((status) => entry('2026-11-21T12:00:00', status))

    expect(ids(scheduleEntries([...finished, waiting, running], now))).toEqual([running.id, waiting.id])
  })

  it('is empty when nothing is Waiting or Running', () => {
    expect(scheduleEntries([entry('2026-11-21T12:00:00', 'Done')], now)).toEqual([])
  })
})
