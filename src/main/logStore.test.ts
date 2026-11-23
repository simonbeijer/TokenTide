import { readFileSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { LogLine } from '../shared/log'
import { createLogStore } from './logStore'

const done: LogLine = { time: '2026-11-16T05:00:03.000Z', status: 'Done', sessionId: 'abc', lastLine: 'Hi!' }
const missed: LogLine = { time: '2026-11-16T06:00:00.000Z', status: 'Failed', note: 'missed start time' }

describe('log store', () => {
  let folder: string

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'tokentide-log-'))
  })

  afterEach(async () => {
    await rm(folder, { recursive: true, force: true })
  })

  it('adds one line per event at the end of the file, also after a restart', () => {
    const file = join(folder, 'data', 'log.jsonl')
    createLogStore(file).append(done)
    createLogStore(file).append(missed)

    expect(readFileSync(file, 'utf8')).toBe(`${JSON.stringify(done)}\n${JSON.stringify(missed)}\n`)
  })
})
