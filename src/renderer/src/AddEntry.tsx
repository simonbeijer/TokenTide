import { useEffect, useState } from 'react'
import type { RunOptions, StartChoice, WakeOptions } from '../../shared/entry'
import { emptyEntryForm, entryFormReady, entrySubmission } from '../../shared/entryForm'
import { EntryForm } from './EntryForm'

interface Props {
  onAddWake: (start: StartChoice, options: WakeOptions) => void
  onAddRun: (start: StartChoice, options: RunOptions) => void
}

/** The "+ Add" button and, when it is open, the form directly under it. */
export function AddEntry({ onAddWake, onAddRun }: Props) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState(emptyEntryForm)
  const [projects, setProjects] = useState<string[]>([])

  useEffect(() => {
    if (open) void window.tokentide.listProjects().then(setProjects)
  }, [open])

  const close = () => {
    setOpen(false)
    setValues(emptyEntryForm)
  }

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
    close()
  }

  return (
    <>
      <button
        type="button"
        className="btn add-button"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        + Add
      </button>
      {open && (
        <EntryForm
          values={values}
          onChange={setValues}
          projects={projects}
          onNewProject={() => void chooseProject()}
          onSubmit={add}
          actions={
            <>
              <button type="button" className="btn" onClick={close}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={!ready}>
                Add
              </button>
            </>
          }
        />
      )}
    </>
  )
}
