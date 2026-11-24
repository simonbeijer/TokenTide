import type { ReactNode } from 'react'
import type { Entry } from '../../shared/entry'
import { entryDetailsAction } from '../../shared/entryDetails'
import { entryFormFromEntry } from '../../shared/entryForm'
import { EntryForm } from './EntryForm'

interface Props {
  entry: Entry
  /** Ends the Running Entry, as the stop button always has. */
  onStop: () => void
  /** Takes the Entry out of the list and closes the details. */
  onRemove: () => void
  /** Opens the file with the Run's full output. */
  onOpenOutput: () => void
}

/** A row on top of the form rows, with a label and a value that is only read. */
function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="form-row">
      <span className="form-label">{label}</span>
      <div className="controls detail-value">{children}</div>
    </div>
  )
}

/** The Entry details, under its row: the add form in read mode, with the status, Note, Warning and output on top. */
export function EntryDetails({ entry, onStop, onRemove, onOpenOutput }: Props) {
  const action = entryDetailsAction(entry)
  return (
    <EntryForm
      values={entryFormFromEntry(entry)}
      readOnly
      actions={
        action && (
          <button type="button" className="btn" onClick={action === 'Stop' ? onStop : onRemove}>
            {action}
          </button>
        )
      }
    >
      <DetailRow label="Status">{entry.status}</DetailRow>
      {entry.note && <DetailRow label="Note">{entry.note}</DetailRow>}
      {entry.warning && <DetailRow label="Warning">{entry.warning}</DetailRow>}
      {entry.outputFile && (
        <DetailRow label="Output">
          <a
            href="#"
            title={entry.outputFile}
            onClick={(event) => {
              event.preventDefault()
              onOpenOutput()
            }}
          >
            Open full output
          </a>
        </DetailRow>
      )}
    </EntryForm>
  )
}
