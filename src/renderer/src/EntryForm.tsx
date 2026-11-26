import { type ReactNode, useId } from 'react'
import { models, permissionModes } from '../../shared/entry'
import type { EntryFormValues } from '../../shared/entryForm'
import { Box } from './Box'
import { Checkbox, Radio, Segmented } from './controls'
import { projectName } from './entryName'

interface Props {
  values: EntryFormValues
  /** Called with all values when one changes. Not needed in read mode. */
  onChange?: (values: EntryFormValues) => void
  /** Read mode for the Entry details: the same rows, filled in and not editable. */
  readOnly?: boolean
  /** The box title. Without it: the Entry's kind, with "New " in front unless the form is in read mode. */
  title?: string
  /** The Project folders to choose from. The form's own Project is always listed. */
  projects?: string[]
  /** Lets the user pick a new Project folder. Without it there is no "New…" button. */
  onNewProject?: () => void
  onSubmit?: () => void
  /** The buttons at the bottom right, such as Cancel and Add. */
  actions?: ReactNode
  /** Rows above the form rows, such as the status in the Entry details. */
  children?: ReactNode
}

const modelLabel = (model: string) => model.charAt(0).toUpperCase() + model.slice(1)

/** The rows of a Wake or a Run: the "+ Add" form, and the Entry details in read mode. */
export function EntryForm({
  values,
  onChange = () => {},
  readOnly = false,
  title: givenTitle,
  projects = [],
  onNewProject,
  onSubmit,
  actions,
  children
}: Props) {
  const id = useId()
  const set = (changes: Partial<EntryFormValues>) => onChange({ ...values, ...changes })
  const isRun = values.kind === 'Run'
  const title = givenTitle ?? `${readOnly ? '' : 'New '}${values.kind}`
  const projectChoices = values.project === '' || projects.includes(values.project) ? projects : [values.project, ...projects]

  return (
    <Box title={title} className="entry-form">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit?.()
        }}
      >
        {children && <div className="form-rows">{children}</div>}
        <fieldset className="form-rows" disabled={readOnly}>
          <div className="form-row">
            <span className="form-label" id={`${id}-type`}>
              Type
            </span>
            <div className="controls" role="group" aria-labelledby={`${id}-type`}>
              <Checkbox checked={values.kind === 'Wake'} onChange={(wake) => set({ kind: wake ? 'Wake' : 'Run' })}>
                Wake
              </Checkbox>
              <span className="hint">only start a new window</span>
            </div>
          </div>

          {!isRun && (
            <div className="form-row">
              <span className="form-label" id={`${id}-retry`}>
                Retry
              </span>
              <div className="controls" role="group" aria-labelledby={`${id}-retry`}>
                <Checkbox checked={values.retry} onChange={(retry) => set({ retry })}>
                  Keep trying
                </Checkbox>
                <span className="hint">once a minute until it works</span>
              </div>
            </div>
          )}

          {isRun && (
            <>
              <div className="form-row">
                <label className="form-label" htmlFor={`${id}-project`}>
                  Project
                </label>
                <div className="controls">
                  <select
                    id={`${id}-project`}
                    className="select-project"
                    value={values.project}
                    onChange={(event) => set({ project: event.target.value })}
                  >
                    <option value="" disabled>
                      {projectChoices.length === 0 ? 'No Project yet' : 'Choose a Project'}
                    </option>
                    {projectChoices.map((folder) => (
                      <option key={folder} value={folder} title={folder}>
                        {projectName(folder)}
                      </option>
                    ))}
                  </select>
                  {onNewProject && !readOnly && (
                    <button type="button" className="btn" onClick={onNewProject}>
                      New…
                    </button>
                  )}
                </div>
              </div>

              <div className="form-row">
                <span className="form-label" id={`${id}-permissions`}>
                  Permissions
                </span>
                <div className="controls">
                  <Segmented
                    name={`${id}-permissions`}
                    labelledBy={`${id}-permissions`}
                    options={permissionModes}
                    value={values.permissionMode}
                    onChange={(permissionMode) => set({ permissionMode })}
                  />
                </div>
              </div>

              <div className="form-row">
                <label className="form-label" htmlFor={`${id}-model`}>
                  Model
                </label>
                <div className="controls">
                  <select
                    id={`${id}-model`}
                    className="select-model"
                    value={values.model}
                    onChange={(event) => set({ model: event.target.value })}
                  >
                    {models.map((name) => (
                      <option key={name} value={name}>
                        {modelLabel(name)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row form-row-top">
                <label className="form-label" htmlFor={`${id}-prompt`}>
                  Prompt
                </label>
                <div className="controls">
                  <textarea
                    id={`${id}-prompt`}
                    rows={3}
                    value={values.prompt}
                    onChange={(event) => set({ prompt: event.target.value })}
                  />
                </div>
              </div>
            </>
          )}

          <div className="form-row">
            <span className="form-label" id={`${id}-start`}>
              Start
            </span>
            <div className="controls" role="radiogroup" aria-labelledby={`${id}-start`}>
              <Radio name={`${id}-start`} checked={values.startAt === 'now'} onChange={() => set({ startAt: 'now' })}>
                Now
              </Radio>
              <Radio name={`${id}-start`} checked={values.startAt === 'clock'} onChange={() => set({ startAt: 'clock' })}>
                At
              </Radio>
              <input
                type="time"
                aria-label="Start clock time"
                value={values.clock}
                onChange={(event) => set({ clock: event.target.value, startAt: 'clock' })}
              />
            </div>
          </div>

          {isRun && (
            <div className="form-row">
              <label className="form-label" htmlFor={`${id}-hard-stop`}>
                Hard stop
              </label>
              <div className="controls">
                <input
                  id={`${id}-hard-stop`}
                  type="time"
                  value={values.hardStop}
                  onChange={(event) => set({ hardStop: event.target.value })}
                />
                {!readOnly && <span className="hint">empty for none</span>}
              </div>
            </div>
          )}
        </fieldset>

        {actions && <div className="form-actions">{actions}</div>}
      </form>
    </Box>
  )
}
