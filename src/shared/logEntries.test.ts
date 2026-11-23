import { describe, expect, it } from 'vitest'
import type { Entry, EntryStatus } from './entry'
import { finishTimeOf, logEntries, logText } from './logEntries'

let nextId = 0
const entry = (status: EntryStatus, fields: Partial<Entry> = {}): Entry => ({
  id: `entry-${nextId++}`,
  kind: 'Run',
  startTime: { at: new Date('2026-11-21T06:00:00').toISOString() },
  retry: false,
  status,
  ...fields
})
const finishedAt = (time: string) => ({ finishedAt: new Date(time).toISOString() })
const ids = (entries: Entry[]) => entries.map((each) => each.id)

describe('Log', () => {
  it('lists the finished Entries, newest first', () => {
    const early = entry('Done', finishedAt('2026-11-21T06:00:00'))
    const late = entry('Stopped', finishedAt('2026-11-21T11:42:00'))
    const middle = entry('Failed', finishedAt('2026-11-21T09:20:00'))
    const limit = entry('Limit reached', finishedAt('2026-11-21T08:51:00'))

    expect(ids(logEntries([early, late, middle, limit]))).toEqual([late.id, middle.id, limit.id, early.id])
  })

  it('leaves out Waiting and Running Entries', () => {
    const done = entry('Done', finishedAt('2026-11-21T06:00:00'))

    expect(ids(logEntries([entry('Waiting'), done, entry('Running')]))).toEqual([done.id])
  })

  it('is empty when no Entry is finished', () => {
    expect(logEntries([entry('Waiting'), entry('Running')])).toEqual([])
  })

  it('places an Entry saved without a finish time at its Start time', () => {
    const old = entry('Done', { startTime: { at: new Date('2026-11-21T10:00:00').toISOString() } })
    const before = entry('Done', finishedAt('2026-11-21T09:00:00'))
    const after = entry('Done', finishedAt('2026-11-21T11:00:00'))

    expect(ids(logEntries([before, old, after]))).toEqual([after.id, old.id, before.id])
    expect(finishTimeOf(old)).toEqual(new Date('2026-11-21T10:00:00'))
  })

  it('places an old Entry with no time at all last, and gives it no time', () => {
    const timeless = entry('Done', { startTime: 'Now' })
    const dated = entry('Done', finishedAt('2026-11-21T09:00:00'))

    expect(ids(logEntries([timeless, dated]))).toEqual([dated.id, timeless.id])
    expect(finishTimeOf(timeless)).toBeUndefined()
  })

  it('shows the Note when there is one, and otherwise the last line from Claude', () => {
    expect(logText(entry('Stopped', { lastLine: 'Interrupted', note: 'hard stop' }))).toBe('hard stop')
    expect(logText(entry('Done', { lastLine: 'All 14 tests pass' }))).toBe('All 14 tests pass')
    expect(logText(entry('Stopped'))).toBe('')
  })
})
