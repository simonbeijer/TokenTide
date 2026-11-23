import type { Entry } from './entry'

/** Done, Limit reached, Stopped and Failed: the statuses of an Entry that is in the Log. */
export const isFinished = (entry: Pick<Entry, 'status'>) => entry.status !== 'Waiting' && entry.status !== 'Running'

/**
 * When the Entry finished. An Entry saved before the finish time was kept falls back to its Start time,
 * and one with Start time Now saved before `addedAt` was kept has no time at all.
 */
export function finishTimeOf(entry: Entry): Date | undefined {
  if (entry.finishedAt) return new Date(entry.finishedAt)
  if (entry.startTime !== 'Now') return new Date(entry.startTime.at)
  return entry.addedAt ? new Date(entry.addedAt) : undefined
}

/** For sorting: an Entry with no time goes last. */
const sortTime = (entry: Entry) => finishTimeOf(entry)?.getTime() ?? -Infinity

/** The Entries the Log lists: the finished ones, newest first. */
export function logEntries(entries: Entry[]): Entry[] {
  return entries.filter(isFinished).sort((a, b) => sortTime(b) - sortTime(a))
}

/** What a Log row shows after "> ": the Note, which says why the Entry got its status, or else the last line from Claude. */
export const logText = (entry: Entry): string => entry.note || entry.lastLine || ''
