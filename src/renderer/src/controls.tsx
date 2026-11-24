import type { ReactNode } from 'react'

// Checkbox, radio and segmented control from docs/design/DESIGN_HANDOFF.md, section 7.
// Each is a real <input> that is hidden visually, so the keyboard and screen readers work as usual,
// next to a <span> that has the look.

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
}

/** A 14 px square, green with a small dark square in the middle when ticked. */
export function Checkbox({ checked, onChange, children }: CheckboxProps) {
  return (
    <label className="check">
      <input type="checkbox" className="visually-hidden" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="check-mark" aria-hidden="true" />
      {children}
    </label>
  )
}

interface RadioProps {
  name: string
  checked: boolean
  onChange: () => void
  children: ReactNode
}

/** A 12 px square with a small green square in the middle when chosen. */
export function Radio({ name, checked, onChange, children }: RadioProps) {
  return (
    <label className="check">
      <input type="radio" className="visually-hidden" name={name} checked={checked} onChange={onChange} />
      <span className="radio-mark" aria-hidden="true" />
      {children}
    </label>
  )
}

interface SegmentedProps<T extends string> {
  name: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  /** The id of the row label that names the group. */
  labelledBy: string
}

/** Buttons side by side, one of them selected. Radios underneath, so the arrow keys move the choice. */
export function Segmented<T extends string>({ name, options, value, onChange, labelledBy }: SegmentedProps<T>) {
  return (
    <div className="segmented" role="radiogroup" aria-labelledby={labelledBy}>
      {options.map((option) => (
        <label key={option} className="segment">
          <input
            type="radio"
            className="visually-hidden"
            name={name}
            checked={value === option}
            onChange={() => onChange(option)}
          />
          <span className="segment-face">{option}</span>
        </label>
      ))}
    </div>
  )
}
