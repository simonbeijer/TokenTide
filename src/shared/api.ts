import type { ClaudeLocation } from './claude'
import type { Entry, RunOptions, StartChoice, WakeOptions } from './entry'
import type { EntrySubmission } from './entryForm'
import type { WeeklyReset } from './weeklyReset'

/** The two values in the Status panel. The app reads them from Claude's output, and the user can type over them. */
export interface StatusValues {
  /**
   * When the current Window ends, as an ISO timestamp: read from Claude's output, recalculated after an answer,
   * or from the typed clock time, which is at most 5 hours ahead, otherwise already passed.
   */
  windowEnd?: string
  weeklyReset?: WeeklyReset
}

/** What the preload script exposes to the app window as `window.tokentide`. */
export interface TokenTideApi {
  listEntries(): Promise<Entry[]>
  addWake(start: StartChoice, options: WakeOptions): Promise<Entry>
  addRun(start: StartChoice, options: RunOptions): Promise<Entry>
  /** The Project folders the user has picked before. */
  listProjects(): Promise<string[]>
  /** Lets the user pick a folder and saves it as a Project. Undefined when the user cancels. */
  chooseProject(): Promise<string | undefined>
  /** Gives a Waiting Entry new values. Any other Entry is left as it is, and the promise gives undefined. */
  editEntry(id: string, submission: EntrySubmission): Promise<Entry | undefined>
  stopEntry(id: string): Promise<void>
  /** Removes an Entry that is not Running. A Running Entry is left as it is. */
  removeEntry(id: string): Promise<void>
  /** Opens the file with a Run's full output in the app the computer uses for it. Does nothing for an Entry without one. */
  openOutput(id: string): Promise<void>
  /** Clear: removes every finished Entry. The Log file and the output files stay. */
  clear(): Promise<void>
  onEntriesChanged(listener: (entries: Entry[]) => void): () => void
  getClaude(): Promise<ClaudeLocation>
  /** Sets the path to Claude. An empty path lets the app find Claude by itself again. */
  setClaudePath(path: string): Promise<ClaudeLocation>
  getStatusValues(): Promise<StatusValues>
  /** Called when the app itself changes the values, such as a Wake that recalculates the Window end. */
  onStatusValuesChanged(listener: (values: StatusValues) => void): () => void
  /** Sets the Window end to the next time the clock shows `clock` ("HH:MM"). */
  setWindowEnd(clock: string): Promise<StatusValues>
  setWeeklyReset(reset: WeeklyReset): Promise<StatusValues>
  /** Makes the app window as tall as its content, which is `height` CSS pixels. */
  fitHeight(height: number): void
}

export const channels = {
  listEntries: 'entries:list',
  addWake: 'entries:add-wake',
  addRun: 'entries:add-run',
  listProjects: 'projects:list',
  chooseProject: 'projects:choose',
  editEntry: 'entries:edit',
  stopEntry: 'entries:stop',
  removeEntry: 'entries:remove',
  openOutput: 'entries:open-output',
  clear: 'entries:clear',
  entriesChanged: 'entries:changed',
  getClaude: 'claude:get',
  setClaudePath: 'claude:set-path',
  getStatusValues: 'status:get',
  statusValuesChanged: 'status:changed',
  setWindowEnd: 'status:set-window-end',
  setWeeklyReset: 'status:set-weekly-reset',
  fitHeight: 'window:fit-height'
} as const
