import type { ReactNode } from 'react'

interface Props {
  /** Written on the top border, in capitals. */
  title: string
  /** A list box (Schedule, Log) has less padding at the bottom and no gap between rows. */
  list?: boolean
  className?: string
  /** The name screen readers use. The title by default. */
  label?: string
  children: ReactNode
}

/** The frame every section of the app window sits in, with its title on the top border. */
export function Box({ title, list = false, className, label = title, children }: Props) {
  const classes = ['box', list && 'box-list', className].filter(Boolean).join(' ')
  return (
    <section className={classes} aria-label={label}>
      <h2 className="box-title">{title}</h2>
      {children}
    </section>
  )
}
