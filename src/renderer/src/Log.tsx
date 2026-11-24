import type { ReactNode } from 'react'
import { formatClock } from '../../shared/clock'
import type { Entry } from '../../shared/entry'
import { finishTimeOf, logEntries, logText } from '../../shared/logEntries'
import { Box } from './Box'
import { EntryRow } from './EntryRow'
import { entryName } from './entryName'

const formatTime = (at: Date | undefined) => (at ? formatClock(at) : '')

interface Props {
  /** All Entries. The Log picks the finished ones. */
  entries: Entry[]
  onClear: () => void
  /** The Entry whose details are open, if any. */
  openEntryId?: string
  /** A click on a row: opens that Entry's details, or closes them when they are open. */
  onToggleEntry: (id: string) => void
  /** The Entry details shown under the open row. */
  renderDetails: (entry: Entry) => ReactNode
}

/** The finished Entries, newest first: finish time, name, and the Note or else Claude's last line. Hidden while none is finished. */
export function Log({ entries, onClear, openEntryId, onToggleEntry, renderDetails }: Props) {
  const finished = logEntries(entries)
  if (finished.length === 0) return null
  return (
    <Box title="Log" list className="log">
      <ul className="schedule-list log-list">
        {finished.map((entry) => (
          <EntryRow
            key={entry.id}
            className="log-row"
            onToggle={() => onToggleEntry(entry.id)}
            details={entry.id === openEntryId ? renderDetails(entry) : undefined}
          >
            <span className="time">{formatTime(finishTimeOf(entry))}</span>
            <span className="name">{entryName(entry)}</span>
            <span className="prompt">&gt; {logText(entry)}</span>
          </EntryRow>
        ))}
      </ul>
      <button type="button" className="btn log-clear" onClick={onClear}>
        Clear
      </button>
    </Box>
  )
}
