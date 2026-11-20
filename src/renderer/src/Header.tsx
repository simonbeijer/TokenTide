import { headerTime } from '../../shared/headerTime'

interface Props {
  now: Date
}

/** The top of the app window, and the area the user drags it by. */
export function Header({ now }: Props) {
  return (
    <header className="app-header">
      <span className="app-title">TOKENTIDE</span>
      <time className="app-time" dateTime={now.toISOString()}>
        {headerTime(now)}
      </time>
    </header>
  )
}
