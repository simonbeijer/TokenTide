import { useEffect, useRef, useState } from 'react'
import type { ClaudeLocation } from '../../shared/claude'
import type { Entry } from '../../shared/entry'
import { startTimeLabel } from '../../shared/startTimeLabel'
import { AddEntry } from './AddEntry'
import { Box } from './Box'
import { ClaudeSetting } from './ClaudeSetting'
import { Header } from './Header'
import { Log } from './Log'
import { StatusPanel } from './StatusPanel'
import { statusClass } from './statusClass'

/** The folder's own name, which is what the user knows a Project by. */
const projectName = (folder: string) => folder.split('/').filter(Boolean).at(-1) ?? folder

export function App() {
  const [entries, setEntries] = useState<Entry[]>([])

  useEffect(() => {
    void window.tokentide.listEntries().then(setEntries)
    return window.tokentide.onEntriesChanged(setEntries)
  }, [])

  const [claude, setClaude] = useState<ClaudeLocation>()
  useEffect(() => {
    void window.tokentide.getClaude().then(setClaude)
  }, [])

  // Redraw on each whole minute, so the header clock turns over with the system clock, the Status panel counts down,
  // and "05:00 tomorrow" turns into "05:00" after midnight.
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), 60_000 - (now.getTime() % 60_000))
    return () => clearTimeout(timer)
  }, [now])

  // The app window is as tall as its content, so it grows and shrinks when the add form opens or a row is added.
  const appRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const app = appRef.current
    if (!app) return
    const observer = new ResizeObserver(() => window.tokentide.fitHeight(app.offsetHeight))
    observer.observe(app)
    return () => observer.disconnect()
  }, [])

  return (
    <main className="app" ref={appRef}>
      <Header now={now} />
      {claude && !claude.found && (
        <p role="alert" className="claude-missing">
          {claude.path ? `Claude was not found at ${claude.path}.` : 'Claude was not found.'}{' '}
          <a href="#claude-setting">Set the path to Claude</a> in the Claude setting.
        </p>
      )}
      <StatusPanel now={now} />
      <Box title="Schedule" list>
        <ul className="entry-list" aria-label="Entries">
          {entries.map((entry) => (
            <li key={entry.id} className="entry">
              <span className="entry-kind">{entry.kind}</span>
              <span className="entry-start">{startTimeLabel(entry.startTime, now)}</span>
              {entry.retry && <span className="entry-retry">Retry</span>}
              {entry.run && (
                <span className="entry-run" title={`${entry.run.project}\n${entry.run.permissionMode} · ${entry.run.model}\n\n${entry.run.prompt}`}>
                  {projectName(entry.run.project)} · {entry.run.model}
                </span>
              )}
              {entry.hardStopAt && (
                <span className="entry-hard-stop" title="Hard stop">
                  stops {startTimeLabel({ at: entry.hardStopAt }, now)}
                </span>
              )}
              <span className={`entry-status ${statusClass(entry.status)}`}>{entry.status}</span>
              {entry.note && <span className="entry-note">{entry.note}</span>}
              {entry.warning && (
                <span className="entry-warning" role="note">
                  Warning: {entry.warning}
                </span>
              )}
              {(entry.kind === 'Run' || entry.retry) && entry.status === 'Running' && (
                <button type="button" className="btn entry-stop" onClick={() => void window.tokentide.stopEntry(entry.id)}>
                  Stop
                </button>
              )}
              {entry.status !== 'Running' && (
                <button type="button" className="btn entry-remove" onClick={() => void window.tokentide.removeEntry(entry.id)}>
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      </Box>
      <AddEntry
        onAddWake={(start, options) => void window.tokentide.addWake(start, options)}
        onAddRun={(start, options) => void window.tokentide.addRun(start, options)}
      />
      <Log />
      {claude && (
        <ClaudeSetting claude={claude} onChoosePath={(path) => void window.tokentide.setClaudePath(path).then(setClaude)} />
      )}
    </main>
  )
}
