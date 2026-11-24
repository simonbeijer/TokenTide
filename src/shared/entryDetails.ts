import type { Entry } from './entry'

/** The one button the Entry details have: Stop, Remove, or none for a Running Wake without Retry. */
export type EntryDetailsAction = 'Stop' | 'Remove'

/** A Running Run, or a Running Wake with Retry, can be stopped. An Entry that is not Running can be removed. */
export function entryDetailsAction(entry: Pick<Entry, 'kind' | 'status' | 'retry'>): EntryDetailsAction | undefined {
  if (entry.status !== 'Running') return 'Remove'
  return entry.kind === 'Run' || entry.retry ? 'Stop' : undefined
}
