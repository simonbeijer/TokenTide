import { formatClock } from '../../shared/clock'
import type { Entry } from '../../shared/entry'
import { finishTimeOf, logEntries, logText } from '../../shared/logEntries'
import { Box } from './Box'
import { entryName } from './entryName'

const formatTime = (at: Date | undefined) => (at ? formatClock(at) : '')

interface Props {
  /** All Entries. The Log picks the finished ones. */
  entries: Entry[]
  onClear: () => void
}

/** The finished Entries, newest first: finish time, name, and the Note or else Claude's last line. Hidden while none is finished. */
export function Log({ entries, onClear }: Props) {
  const finished = logEntries(entries)
  if (finished.length === 0) return null
  return (
    <Box title="Log" list className="log">
      <ul className="schedule-list log-list">
        {finished.map((entry) => (
          <li key={entry.id} className="schedule-row log-row">
            <span className="time">{formatTime(finishTimeOf(entry))}</span>
            <span className="name">{entryName(entry)}</span>
            <span className="prompt">&gt; {logText(entry)}</span>
          </li>
        ))}
      </ul>
      <button type="button" className="btn log-clear" onClick={onClear}>
        Clear
      </button>
    </Box>
  )
}
