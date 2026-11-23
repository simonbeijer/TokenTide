import { describe, expect, it } from 'vitest'
import { timeLeftLabel, timeUntilLabel, weeklyResetLabel, windowSpanLabel } from './statusPanelLabels'

const minute = 60_000
const hour = 60 * minute
const day = 24 * hour

describe('time left in the current Window', () => {
  it('shows hours and minutes', () => {
    expect(timeLeftLabel(2 * hour + 10 * minute)).toBe('2h 10m left')
  })

  it('shows only minutes under an hour', () => {
    expect(timeLeftLabel(45 * minute)).toBe('45m left')
  })

  it('rounds a part of a minute up, so it never says 0m before the end', () => {
    expect(timeLeftLabel(10_000)).toBe('1m left')
    expect(timeLeftLabel(hour - 30_000)).toBe('1h left')
  })
})

describe('time until the next Window or the Weekly reset', () => {
  it('shows hours and minutes under a day', () => {
    expect(timeUntilLabel(2 * hour + 10 * minute)).toBe('in 2h 10m')
    expect(timeUntilLabel(45 * minute)).toBe('in 45m')
  })

  it('shows whole days from a day up, counting only the days that have fully passed', () => {
    expect(timeUntilLabel(day)).toBe('in 1 day')
    expect(timeUntilLabel(day + 20 * hour)).toBe('in 1 day')
    expect(timeUntilLabel(4 * day + 3 * hour)).toBe('in 4 days')
  })
})

describe('the span of a Window', () => {
  it('shows the start and the end as clock times with an en dash', () => {
    expect(windowSpanLabel(new Date('2026-11-16T15:00:00'))).toBe('10:00–15:00')
  })

  it('runs over midnight', () => {
    expect(windowSpanLabel(new Date('2026-11-17T02:30:00'))).toBe('21:30–02:30')
  })
})

describe('the Weekly reset', () => {
  it('shows the short weekday and the clock time', () => {
    expect(weeklyResetLabel({ weekday: 5, clock: '06:00' })).toBe('Fri 06:00')
    expect(weeklyResetLabel({ weekday: 0, clock: '23:30' })).toBe('Sun 23:30')
  })
})
