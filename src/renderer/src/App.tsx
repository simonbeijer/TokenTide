import { useEffect, useRef, useState } from 'react'
import type { ClaudeLocation } from '../../shared/claude'
import type { Entry } from '../../shared/entry'
import { AddEntry } from './AddEntry'
import { ClaudeSetting } from './ClaudeSetting'
import { Header } from './Header'
import { Log } from './Log'
import { Schedule } from './Schedule'
import { StatusPanel } from './StatusPanel'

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
      <Schedule entries={entries} now={now} />
      <AddEntry
        onAddWake={(start, options) => void window.tokentide.addWake(start, options)}
        onAddRun={(start, options) => void window.tokentide.addRun(start, options)}
      />
      <Log entries={entries} onClear={() => void window.tokentide.clear()} />
      {claude && (
        <ClaudeSetting claude={claude} onChoosePath={(path) => void window.tokentide.setClaudePath(path).then(setClaude)} />
      )}
    </main>
  )
}
