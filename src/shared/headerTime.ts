import { formatClock } from './clock'

const shortWeekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** The day and time in the header, for example "Sat 12:50", in local time. */
export function headerTime(now: Date): string {
  return `${shortWeekdays[now.getDay()]} ${formatClock(now)}`
}
