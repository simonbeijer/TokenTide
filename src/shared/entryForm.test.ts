import { describe, expect, it } from 'vitest'
import type { Entry } from './entry'
import { editFormFromEntry, emptyEntryForm, entryFormFromEntry, newEntryForm, type EntryFormValues, entryFormReady, entrySubmission } from './entryForm'

const form = (values: Partial<EntryFormValues>): EntryFormValues => ({ ...emptyEntryForm, ...values })

describe('Entry form', () => {
  it('sends a Run with its Hard stop when it is filled in', () => {
    const values = form({ kind: 'Run', project: '/dev/boat-booking', prompt: 'Write tests', startAt: 'clock', clock: '15:05', hardStop: '17:00' })

    expect(entrySubmission(values)).toEqual({
      kind: 'Run',
      start: { clock: '15:05' },
      options: { project: '/dev/boat-booking', prompt: 'Write tests', permissionMode: 'Auto', model: 'opus', hardStop: '17:00' }
    })
  })

  it('sends a Wake with Retry when it is ticked', () => {
    expect(entrySubmission(form({ kind: 'Wake', retry: true }))).toEqual({ kind: 'Wake', start: 'Now', options: { retry: true } })
  })

  it('is ready for a Wake with Start time Now', () => {
    expect(entryFormReady(form({ kind: 'Wake' }))).toBe(true)
  })

  it('needs a clock time when the Start time is At', () => {
    expect(entryFormReady(form({ kind: 'Wake', startAt: 'clock' }))).toBe(false)
    expect(entryFormReady(form({ kind: 'Wake', startAt: 'clock', clock: '15:00' }))).toBe(true)
  })

  it('needs a Project and a prompt that is not only spaces for a Run', () => {
    expect(entryFormReady(form({ kind: 'Run', prompt: 'Write tests' }))).toBe(false)
    expect(entryFormReady(form({ kind: 'Run', project: '/dev/boat-booking', prompt: '  ' }))).toBe(false)
    expect(entryFormReady(form({ kind: 'Run', project: '/dev/boat-booking', prompt: 'Write tests' }))).toBe(true)
  })

  it('reads a Run Entry back into the form', () => {
    const run: Entry = {
      id: 'run',
      kind: 'Run',
      startTime: { at: new Date('2026-11-21T15:05:00').toISOString() },
      retry: false,
      status: 'Waiting',
      run: { project: '/dev/boat-booking', prompt: 'Write tests', permissionMode: 'Skip all prompts', model: 'sonnet', hardStop: '17:00' }
    }

    expect(entryFormFromEntry(run)).toEqual({
      kind: 'Run',
      retry: false,
      project: '/dev/boat-booking',
      permissionMode: 'Skip all prompts',
      model: 'sonnet',
      prompt: 'Write tests',
      hardStop: '17:00',
      startAt: 'clock',
      clock: '15:05'
    })
  })

  it('reads a Wake Entry with Retry and Start time Now back into the form', () => {
    const wake: Entry = { id: 'wake', kind: 'Wake', startTime: 'Now', retry: true, status: 'Running' }

    expect(entryFormFromEntry(wake)).toEqual({ ...emptyEntryForm, kind: 'Wake', retry: true, startAt: 'now' })
  })

  it('opens with the clock time set to now', () => {
    expect(newEntryForm(new Date('2026-11-15T14:07:00'))).toMatchObject({ startAt: 'now', clock: '14:07' })
  })

  describe('Edit', () => {
    const now = new Date('2026-11-15T14:07:00')
    const wake = (status: Entry['status'], startTime: Entry['startTime']): Entry => ({ id: 'wake', kind: 'Wake', startTime, retry: true, status })

    it('a Waiting Entry keeps its Start time', () => {
      expect(editFormFromEntry(wake('Waiting', { at: new Date('2026-11-15T16:30:00').toISOString() }), now)).toMatchObject({
        startAt: 'clock',
        clock: '16:30',
        retry: true
      })
    })

    it('a Waiting Entry with Start time Now gets the clock time set to now', () => {
      expect(editFormFromEntry(wake('Waiting', 'Now'), now)).toMatchObject({ startAt: 'now', clock: '14:07' })
    })

    it('a finished Entry starts Now, with the clock time set to now', () => {
      expect(editFormFromEntry(wake('Stopped', { at: new Date('2026-11-15T09:00:00').toISOString() }), now)).toMatchObject({
        startAt: 'now',
        clock: '14:07',
        retry: true
      })
    })
  })
})
