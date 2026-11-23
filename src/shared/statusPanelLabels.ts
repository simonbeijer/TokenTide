import { formatClock, shortWeekdays } from './clock'
import type { WeeklyReset } from './weeklyReset'
import { windowLength } from './windowStatus'

/** A part of a minute counts as a whole one, so a label never says 0m before the end. */
const wholeMinutes = (milliseconds: number) => Math.ceil(milliseconds / 60_000)

/** "2h 10m", "2h" or "45m". */
const hoursAndMinutes = (milliseconds: number): string => {
  const totalMinutes = wholeMinutes(milliseconds)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours === 0) return `${minutes}m`
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`
}

/** The time left in the current Window: "2h 10m left" or "45m left". */
export function timeLeftLabel(milliseconds: number): string {
  return `${hoursAndMinutes(milliseconds)} left`
}

const minutesPerDay = 24 * 60

/** The time until something starts: "in 2h 10m" or "in 45m", and "in 1 day" or "in 4 days" from a day up. */
export function timeUntilLabel(milliseconds: number): string {
  const days = Math.floor(wholeMinutes(milliseconds) / minutesPerDay)
  if (days === 0) return `in ${hoursAndMinutes(milliseconds)}`
  return days === 1 ? 'in 1 day' : `in ${days} days`
}

/** The span of the Window that ends at `end`: "10:00–15:00", with an en dash. */
export function windowSpanLabel(end: Date): string {
  const start = new Date(end.getTime() - windowLength)
  return `${formatClock(start)}–${formatClock(end)}`
}

/** The Weekly reset as the Status panel shows it: "Fri 06:00". */
export function weeklyResetLabel(reset: WeeklyReset): string {
  return `${shortWeekdays[reset.weekday]} ${reset.clock}`
}
