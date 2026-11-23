import { appendFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import type { LogLine } from '../shared/log'

export interface LogStore {
  append(line: LogLine): void
}

/** Keeps the log as one JSON object per line in one file, so it survives restarts and a line is never rewritten. */
export function createLogStore(filePath: string): LogStore {
  return {
    append(line) {
      mkdirSync(dirname(filePath), { recursive: true })
      appendFileSync(filePath, `${JSON.stringify(line)}\n`)
    }
  }
}
