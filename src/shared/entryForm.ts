import { formatClock } from './clock'
import { type Entry, type EntryKind, models, type PermissionMode, type RunOptions, type StartChoice, type WakeOptions } from './entry'

/** What the "+ Add" form holds, and what the Entry details show in read mode. */
export interface EntryFormValues {
  kind: EntryKind
  /** Wake only. */
  retry: boolean
  /** Run only: the Project's folder. */
  project: string
  permissionMode: PermissionMode
  model: string
  prompt: string
  /** Run only: a clock time "HH:MM", or empty for no Hard stop. */
  hardStop: string
  startAt: 'now' | 'clock'
  /** The clock time "HH:MM" when `startAt` is "clock". */
  clock: string
}

export const emptyEntryForm: EntryFormValues = {
  kind: 'Run',
  retry: false,
  project: '',
  permissionMode: 'Auto',
  model: models[0],
  prompt: '',
  hardStop: '',
  startAt: 'now',
  clock: ''
}

/**
 * The "+ Add" form as it opens: empty, but with the clock time set to now, so the At field shows a time
 * the user can step from instead of "--:--".
 */
export function newEntryForm(now: Date): EntryFormValues {
  return { ...emptyEntryForm, clock: formatClock(now) }
}

export type EntrySubmission =
  | { kind: 'Wake'; start: StartChoice; options: WakeOptions }
  | { kind: 'Run'; start: StartChoice; options: RunOptions }

/** What "Add" sends for the filled-in form. */
export function entrySubmission(values: EntryFormValues): EntrySubmission {
  const start: StartChoice = values.startAt === 'now' ? 'Now' : { clock: values.clock }
  if (values.kind === 'Wake') return { kind: 'Wake', start, options: { retry: values.retry } }
  const { project, prompt, permissionMode, model, hardStop } = values
  // The prompt is sent exactly as written, so it is not trimmed.
  return { kind: 'Run', start, options: { project, prompt, permissionMode, model, ...(hardStop && { hardStop }) } }
}

/** Add is enabled once the Start time is set and, for a Run, a Project and a prompt are filled in. */
export function entryFormReady(values: EntryFormValues): boolean {
  const startReady = values.startAt === 'now' || values.clock !== ''
  const runReady = values.project !== '' && values.prompt.trim() !== ''
  return startReady && (values.kind === 'Wake' || runReady)
}

/** The form filled in with an existing Entry's values, for the Entry details. */
export function entryFormFromEntry(entry: Entry): EntryFormValues {
  const start =
    entry.startTime === 'Now'
      ? { startAt: 'now' as const, clock: '' }
      : { startAt: 'clock' as const, clock: formatClock(new Date(entry.startTime.at)) }
  const { hardStop = '', ...run } = entry.run ?? {}
  return { ...emptyEntryForm, ...run, hardStop, kind: entry.kind, retry: entry.retry, ...start }
}

/**
 * The form an Entry opens with when the user presses Edit. A Waiting Entry keeps its Start time.
 * A finished Entry starts Now by default, because its old clock time has passed and would mean tomorrow.
 * The clock field is never empty, so the At field always shows a time.
 */
export function editFormFromEntry(entry: Entry, now: Date): EntryFormValues {
  const values = entryFormFromEntry(entry)
  const clock = values.clock || formatClock(now)
  return entry.status === 'Waiting' ? { ...values, clock } : { ...values, startAt: 'now', clock: formatClock(now) }
}
