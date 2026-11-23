import type { Entry } from './entry'

/** The moment an Entry's Start time stands for: its clock time, or for Start time Now the moment it was added. */
export function startTimeOf(entry: Entry, now: Date): Date {
  if (entry.startTime !== 'Now') return new Date(entry.startTime.at)
  return entry.addedAt ? new Date(entry.addedAt) : now
}

/**
 * Compares Entries by Start time, for `sort`. The sort is stable, so Entries with the same Start time
 * keep the order of the list, which is the order they were added.
 */
export const byStartTime = (now: Date) => (a: Entry, b: Entry) => startTimeOf(a, now).getTime() - startTimeOf(b, now).getTime()
