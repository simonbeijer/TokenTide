import type { Entry } from '../shared/entry'
import { byStartTime, startTimeOf } from '../shared/startTimeOrder'
import { hardStopPassed } from './hardStop'

/**
 * The Waiting Runs whose Start time has come, in the order they get their turn: Start time order,
 * and the order they were added for the same Start time. A Run past its Hard stop must never start, so it is left out.
 */
export function runQueue(entries: Entry[], now: Date): Entry[] {
  return entries
    .filter((entry) => entry.kind === 'Run' && entry.status === 'Waiting')
    .filter((entry) => startTimeOf(entry, now) <= now)
    .filter((entry) => !hardStopPassed(entry.hardStopAt ? new Date(entry.hardStopAt) : undefined, now))
    .sort(byStartTime(now))
}
