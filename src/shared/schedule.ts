import type { Entry } from './entry'
import { byStartTime } from './startTimeOrder'

/**
 * The Entries the Schedule lists: the Waiting and Running ones, in Start time order,
 * and the order they were added for the same Start time.
 */
export function scheduleEntries(entries: Entry[], now: Date): Entry[] {
  return entries.filter((entry) => entry.status === 'Waiting' || entry.status === 'Running').sort(byStartTime(now))
}
