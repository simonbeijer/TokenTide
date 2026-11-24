import type { ReactNode } from 'react'
import { formatClock } from '../../shared/clock'
import type { Entry } from '../../shared/entry'
import { scheduleEntries } from '../../shared/schedule'
import { startTimeOf } from '../../shared/startTimeOrder'
import { Box } from './Box'
import { EntryRow } from './EntryRow'
import { entryName } from './entryName'

/** The Waiting and Running Entries: time, name and the start of the prompt. Nothing else. */
interface Props {
  /** All Entries. The Schedule picks the Waiting and Running ones. */
  entries: Entry[]
  now: Date
  /** The Entry whose details are open, if any. */
  openEntryId?: string
  /** A click on a row: opens that Entry's details, or closes them when they are open. */
  onToggleEntry: (id: string) => void
  /** The Entry details shown under the open row. */
  renderDetails: (entry: Entry) => ReactNode
}

export function Schedule({ entries, now, openEntryId, onToggleEntry, renderDetails }: Props) {
  const scheduled = scheduleEntries(entries, now)
  return (
    <Box title="Schedule" list>
      {scheduled.length === 0 ? (
        <p className="schedule-empty">Nothing scheduled.</p>
      ) : (
        <ul className="schedule-list">
          {scheduled.map((entry) => (
            <EntryRow
              key={entry.id}
              onToggle={() => onToggleEntry(entry.id)}
              details={entry.id === openEntryId ? renderDetails(entry) : undefined}
            >
              <span className="time">{formatClock(startTimeOf(entry, now))}</span>
              <span className="name">{entryName(entry)}</span>
              <span className="prompt">{entry.run?.prompt.split('\n')[0] ?? ''}</span>
            </EntryRow>
          ))}
        </ul>
      )}
    </Box>
  )
}
