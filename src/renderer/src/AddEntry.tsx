import { useEffect, useState } from 'react'
import type { RunOptions, StartChoice, WakeOptions } from '../../shared/entry'
import { emptyEntryForm, entryFormReady, entrySubmission } from '../../shared/entryForm'
import { EntryForm } from './EntryForm'

interface Props {
  /** Whether the form is open. The app window keeps one add form or Entry details open at a time. */
  open: boolean
  /** Called with true on "+ Add", and with false on a second click, Cancel or Add. */
  onOpenChange: (open: boolean) => void
  onAddWake: (start: StartChoice, options: WakeOptions) => void
  onAddRun: (start: StartChoice, options: RunOptions) => void
}

/** The "+ Add" button and, when it is open, the form directly under it. */
export function AddEntry({ open, onOpenChange, onAddWake, onAddRun }: Props) {
  return (
    <>
      <button type="button" className="btn add-button" aria-expanded={open} onClick={() => onOpenChange(!open)}>
        + Add
      </button>
      {open && <AddForm onClose={() => onOpenChange(false)} onAddWake={onAddWake} onAddRun={onAddRun} />}
    </>
  )
}

interface AddFormProps {
  onClose: () => void
  onAddWake: Props['onAddWake']
  onAddRun: Props['onAddRun']
}

/** The form's values live only while it is open, so it is empty each time it opens. */
function AddForm({ onClose, onAddWake, onAddRun }: AddFormProps) {
  const [values, setValues] = useState(emptyEntryForm)
  const [projects, setProjects] = useState<string[]>([])

  useEffect(() => {
    void window.tokentide.listProjects().then(setProjects)
  }, [])

  const chooseProject = async () => {
    const folder = await window.tokentide.chooseProject()
    if (!folder) return
    setProjects(await window.tokentide.listProjects())
    setValues((current) => ({ ...current, project: folder }))
  }

  const ready = entryFormReady(values)

  const add = () => {
    if (!ready) return
    const submission = entrySubmission(values)
    if (submission.kind === 'Wake') onAddWake(submission.start, submission.options)
    else onAddRun(submission.start, submission.options)
    onClose()
  }

  return (
    <EntryForm
      values={values}
      onChange={setValues}
      projects={projects}
      onNewProject={() => void chooseProject()}
      onSubmit={add}
      actions={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={!ready}>
            Add
          </button>
        </>
      }
    />
  )
}
