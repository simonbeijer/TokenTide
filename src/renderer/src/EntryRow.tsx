import type { ReactNode } from 'react'

interface Props {
  /** The Entry details, shown directly under the row while it is open. */
  details?: ReactNode
  /** Opens or closes the Entry details. */
  onToggle: () => void
  /** Extra classes on the row, such as the Log's smaller text. */
  className?: string
  /** The row's own cells: time, name and text. */
  children: ReactNode
}

/** A Schedule or Log row. A click opens the Entry details under it, and a second click closes them. */
export function EntryRow({ details, onToggle, className, children }: Props) {
  const open = details !== undefined
  return (
    <li>
      <button type="button" className={['schedule-row', className].filter(Boolean).join(' ')} aria-expanded={open} onClick={onToggle}>
        {children}
      </button>
      {open && <div className="entry-details">{details}</div>}
    </li>
  )
}
