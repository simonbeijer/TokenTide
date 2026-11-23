import { formatClock } from '../../shared/clock'
import type { Entry } from '../../shared/entry'
import { scheduleEntries } from '../../shared/schedule'
import { startTimeOf } from '../../shared/startTimeOrder'
import { Box } from './Box'

/** The folder's own name, which is what the user knows a Project by. */
const projectName = (folder: string) => folder.split('/').filter(Boolean).at(-1) ?? folder

/** The Waiting and Running Entries: time, name and the start of the prompt. Nothing else. */
interface Props {
  /** All Entries. The Schedule picks the Waiting and Running ones. */
  entries: Entry[]
  now: Date
}

export function Schedule({ entries, now }: Props) {
  const scheduled = scheduleEntries(entries, now)
  return (
    <Box title="Schedule" list>
      {scheduled.length === 0 ? (
        <p className="schedule-empty">Nothing scheduled.</p>
      ) : (
        <ul className="schedule-list">
          {scheduled.map((entry) => (
            <li key={entry.id} className="schedule-row">
              <span className="time">{formatClock(startTimeOf(entry, now))}</span>
              <span className="name">{entry.kind === 'Wake' ? 'Wake' : projectName(entry.run!.project)}</span>
              <span className="prompt">{entry.run?.prompt.split('\n')[0] ?? ''}</span>
            </li>
          ))}
        </ul>
      )}
    </Box>
  )
}
