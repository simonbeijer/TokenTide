import type { Entry } from './entry'

/** The one button the Entry details have: Stop, Remove, or none for a Running Wake without Retry. */
export type EntryDetailsAction = 'Stop' | 'Remove'

/** A Running Run, or a Running Wake with Retry, can be stopped. An Entry that is not Running can be removed. */
export function entryDetailsAction(entry: Pick<Entry, 'kind' | 'status' | 'retry'>): EntryDetailsAction | undefined {
  if (entry.status !== 'Running') return 'Remove'
  return entry.kind === 'Run' || entry.retry ? 'Stop' : undefined
}

/**
 * What Edit leads to: a Waiting Entry is saved with its new values, and a finished Entry is added again as a new
 * Entry, so the old one stays in the Log. A Running Entry cannot be edited.
 */
export function entryEditAction(entry: Pick<Entry, 'status'>): 'Save' | 'Add' | undefined {
  if (entry.status === 'Running') return undefined
  return entry.status === 'Waiting' ? 'Save' : 'Add'
}
