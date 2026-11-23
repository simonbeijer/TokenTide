import { useEffect, useState, type ReactNode } from 'react'
import type { StatusValues } from '../../shared/api'
import { formatClock, shortWeekdays } from '../../shared/clock'
import { timeLeftLabel, timeUntilLabel, weeklyResetLabel, windowSpanLabel } from '../../shared/statusPanelLabels'
import { nextWeeklyReset, type WeeklyReset } from '../../shared/weeklyReset'
import { windowLength, windowStatus } from '../../shared/windowStatus'
import { Box } from './Box'

// The list starts on Monday; the values stay as in `Date.getDay`.
const weekdayOrder = [1, 2, 3, 4, 5, 6, 0]

/** The next Weekly reset, or none when the saved value is unreadable, so a bad settings file never breaks the panel. */
const nextResetOf = (reset: WeeklyReset, now: Date): Date | undefined => {
  try {
    return nextWeeklyReset(reset, now)
  } catch {
    return undefined
  }
}

/** A pixel bar filled to `filled` (0 to 1), as in the design handoff. */
function Bar({ filled, label }: { filled: number; label: string }) {
  const percent = Math.round(filled * 100)
  return (
    <div className="bar" role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      {percent > 0 && <div className="bar-fill" style={{ width: `${percent}%` }} />}
    </div>
  )
}

interface StatusRowProps {
  name: string
  sub: string
  /** The middle cell. Empty for the Weekly reset. */
  bar?: ReactNode
  right: string
}

function StatusRow({ name, sub, bar, right }: StatusRowProps) {
  return (
    <div className="session-row">
      <div>
        <p className="session-name">{name}</p>
        <p className="session-sub">{sub}</p>
      </div>
      <div>{bar}</div>
      <p className="session-right">{right}</p>
    </div>
  )
}

interface RowsProps {
  values: StatusValues
  weeklyReset: WeeklyReset
  now: Date
  /** Called on a click, to show the form. */
  onOpen: () => void
}

/** The current Window, the next Window and the Weekly reset, each on a row. */
function StatusRows({ values, weeklyReset, now, onOpen }: RowsProps) {
  const windowEnd = values.windowEnd ? new Date(values.windowEnd) : undefined
  const windows = windowStatus(windowEnd, now)
  const nextReset = nextResetOf(weeklyReset, now)

  return (
    <div
      className="session-rows"
      tabIndex={0}
      title="Click to change the times"
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen()
        }
      }}
    >
      {windows.current && windowEnd ? (
        <>
          <StatusRow
            name="Current window"
            sub={windowSpanLabel(windowEnd)}
            bar={<Bar filled={windows.current.filled} label="Current window" />}
            right={timeLeftLabel(windows.current.endsIn)}
          />
          <StatusRow
            name="Next window"
            sub={windowSpanLabel(new Date(windowEnd.getTime() + windowLength))}
            bar={<Bar filled={0} label="Next window" />}
            right={timeUntilLabel(windows.nextStartsIn)}
          />
        </>
      ) : (
        <>
          <StatusRow name="Current window" sub="No window" bar={<Bar filled={0} label="Current window" />} right="" />
          <StatusRow name="Next window" sub="Can start now" bar={<Bar filled={0} label="Next window" />} right="now" />
        </>
      )}
      <StatusRow
        name="Weekly reset"
        sub={weeklyResetLabel(weeklyReset)}
        right={nextReset ? timeUntilLabel(nextReset.getTime() - now.getTime()) : ''}
      />
    </div>
  )
}

interface FormProps {
  /** The saved values the form is filled with. */
  values: StatusValues
  now: Date
  onSaved: (values: StatusValues) => void
}

/** The two values the user types in: the Window end, which is optional, and the Weekly reset. */
function StatusForm({ values, now, onSaved }: FormProps) {
  // A Window end that has passed is left out, since typing it again would start a Window.
  const [filledWindowEnd] = useState(() => {
    const windowEnd = values.windowEnd ? new Date(values.windowEnd) : undefined
    return windowEnd && windowEnd > now ? formatClock(windowEnd) : ''
  })
  const [windowEndDraft, setWindowEndDraft] = useState(filledWindowEnd)
  const [weekdayDraft, setWeekdayDraft] = useState(values.weeklyReset?.weekday ?? 5)
  const [resetClockDraft, setResetClockDraft] = useState(values.weeklyReset?.clock ?? '')

  return (
    <form
      className="session-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (resetClockDraft === '') return
        void (async () => {
          // A Window end left as it was filled is not sent again, so it never undoes a recalculation made meanwhile.
          if (windowEndDraft !== '' && windowEndDraft !== filledWindowEnd) await window.tokentide.setWindowEnd(windowEndDraft)
          onSaved(await window.tokentide.setWeeklyReset({ weekday: weekdayDraft, clock: resetClockDraft }))
        })()
      }}
    >
      <p className="session-intro">Copy the times from Claude.</p>
      <label className="session-field">
        <span>Window end</span>
        <span className="session-controls">
          <input
            type="time"
            aria-label="Window end"
            value={windowEndDraft}
            onChange={(event) => setWindowEndDraft(event.target.value)}
          />
          <span className="session-hint">optional</span>
        </span>
      </label>
      <div className="session-field" role="group" aria-labelledby="weekly-reset-label">
        <span id="weekly-reset-label">Weekly reset</span>
        <span className="session-controls">
          <select
            aria-label="Weekly reset weekday"
            value={weekdayDraft}
            onChange={(event) => setWeekdayDraft(Number(event.target.value))}
          >
            {weekdayOrder.map((day) => (
              <option key={day} value={day}>
                {shortWeekdays[day]}
              </option>
            ))}
          </select>
          <input
            type="time"
            aria-label="Weekly reset clock time"
            value={resetClockDraft}
            onChange={(event) => setResetClockDraft(event.target.value)}
          />
        </span>
      </div>
      <div className="session-actions">
        <button type="submit" className="btn-primary" disabled={resetClockDraft === ''}>
          Save
        </button>
      </div>
    </form>
  )
}

interface Props {
  now: Date
}

/** The Windows and the Weekly reset. The form takes their place while the Weekly reset is not set, and after a click. */
export function StatusPanel({ now }: Props) {
  const [values, setValues] = useState<StatusValues>()
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    void window.tokentide.getStatusValues().then(setValues)
    // A Wake or a Run that recalculates the Window end shows up in the rows.
    return window.tokentide.onStatusValuesChanged(setValues)
  }, [])

  const saved = (newValues: StatusValues) => {
    setValues(newValues)
    setEditing(false)
  }

  return (
    <Box title="Sessions" className="status-panel" label="Status panel">
      {/* Nothing is shown until the saved values have loaded, so the form never flashes by. */}
      {values &&
        (values.weeklyReset && !editing ? (
          <StatusRows values={values} weeklyReset={values.weeklyReset} now={now} onOpen={() => setEditing(true)} />
        ) : (
          <StatusForm values={values} now={now} onSaved={saved} />
        ))}
    </Box>
  )
}
