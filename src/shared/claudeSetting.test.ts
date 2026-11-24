import { describe, expect, it } from 'vitest'
import { claudeNotFoundText, claudeSourceText } from './claudeSetting'

describe('where the path to Claude came from', () => {
  it('says the user set it', () => {
    expect(claudeSourceText({ path: '/opt/bin/claude', found: true, chosen: true })).toBe('set by you')
  })

  it('says the app found it', () => {
    expect(claudeSourceText({ path: '/Users/me/.local/bin/claude', found: true })).toBe('found by the app')
  })
})

describe('the larger box when Claude is not found', () => {
  it('names the path that did not work', () => {
    expect(claudeNotFoundText({ path: '/opt/bin/claude', found: false, chosen: true })).toBe(
      'Claude was not found at /opt/bin/claude.'
    )
  })

  it('says only that Claude was not found when there is no path', () => {
    expect(claudeNotFoundText({ found: false })).toBe('Claude was not found.')
  })
})
