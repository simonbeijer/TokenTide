import { type ReactNode, useState } from 'react'
import type { Entry } from '../../shared/entry'
import { entryDetailsAction, entryEditAction } from '../../shared/entryDetails'
import {
  editFormFromEntry,
  entryFormFromEntry,
  type EntryFormValues,
  entryFormReady,
  type EntrySubmission,
  entrySubmission
} from '../../shared/entryForm'
import { EntryForm } from './EntryForm'
import { useProjects } from './useProjects'

interface Props {
  entry: Entry
  /** Ends the Running Entry, as the stop button always has. */
  onStop: () => void
  /** Takes the Entry out of the list and closes the details. */
  onRemove: () => void
  /** Opens the file with the Run's full output. */
  onOpenOutput: () => void
  /** Save or Add after Edit: saves a Waiting Entry's new values, or adds a finished Entry again as a new one. */
  onEdit: (submission: EntrySubmission) => void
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

/**
 * The Entry details, under its row: the add form in read mode, with the status, Note, Warning and output on top.
 * Edit makes the form editable for an Entry that is not Running.
 */
export function EntryDetails({ entry, onStop, onRemove, onOpenOutput, onEdit }: Props) {
  const action = entryDetailsAction(entry)
  const editAction = entryEditAction(entry)
  const [editValues, setEditValues] = useState<EntryFormValues>()
  const { projects, chooseProject } = useProjects((project) => setEditValues((current) => current && { ...current, project }))
  // A Waiting Entry that starts while it is being edited goes back to read mode, because a Running Entry cannot be edited.
  const editing = editValues !== undefined && editAction !== undefined

  if (editing) {
    const ready = entryFormReady(editValues)
    const submit = () => {
      if (!ready) return
      onEdit(entrySubmission(editValues))
      setEditValues(undefined)
    }
    return (
      <EntryForm
        title={`Edit ${editValues.kind}`}
        values={editValues}
        onChange={setEditValues}
        projects={projects}
        onNewProject={chooseProject}
        onSubmit={submit}
        actions={
          <>
            <button type="button" className="btn" onClick={() => setEditValues(undefined)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={!ready}>
              {editAction}
            </button>
          </>
        }
      />
    )
  }

  return (
    <EntryForm
      values={entryFormFromEntry(entry)}
      readOnly
      actions={
        (action || editAction) && (
          <>
            {action && (
              <button type="button" className="btn" onClick={action === 'Stop' ? onStop : onRemove}>
                {action}
              </button>
            )}
            {editAction && (
              <button type="button" className="btn" onClick={() => setEditValues(editFormFromEntry(entry, new Date()))}>
                Edit
              </button>
            )}
          </>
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
