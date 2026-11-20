import { describe, expect, it } from 'vitest'
import { headerTime } from './headerTime'

describe('header time', () => {
  it('shows the short weekday and the clock time, as in the design', () => {
    // Nov 21, 2026 is a Saturday.
    expect(headerTime(new Date('2026-11-21T12:50:30'))).toBe('Sat 12:50')
  })

  it('writes the hours with two digits', () => {
    // Nov 16, 2026 is a Monday.
    expect(headerTime(new Date('2026-11-16T07:05:00'))).toBe('Mon 07:05')
  })
})
