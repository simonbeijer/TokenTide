import { useState } from 'react'
import type { ClaudeLocation } from '../../shared/claude'
import { claudeNotFoundText, claudeSourceText } from '../../shared/claudeSetting'
import { Box } from './Box'

interface Props {
  claude: ClaudeLocation
  /** Sets the path to Claude; an empty path lets the app find Claude by itself again. */
  onChoosePath: (path: string) => void
}

/** The larger box the app window shows, without a click, when Claude is not found. */
export function ClaudeMissing({ claude, onChoosePath }: Props) {
  return (
    <Box title="Claude" className="claude-missing">
      <p role="alert" className="claude-text">
        {claudeNotFoundText(claude)}
      </p>
      <ClaudePathForm initial="" chosen={claude.chosen === true} onChoosePath={onChoosePath} />
    </Box>
  )
}

/** The small "Claude path" button at the bottom right, and when it is open, the path in use and the choices above it. */
export function ClaudePathButton({ claude, onChoosePath }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div className="claude-path-setting">
      {open && (
        <Box title="Claude path" className="claude-panel">
          <p className="claude-text claude-path">
            {claude.path} <span className="claude-source">({claudeSourceText(claude)})</span>
          </p>
          <ClaudePathForm
            initial={claude.path ?? ''}
            chosen={claude.chosen === true}
            onChoosePath={(path) => {
              onChoosePath(path)
              setOpen(false)
            }}
            onCancel={() => setOpen(false)}
          />
        </Box>
      )}
      <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        Claude path
      </button>
    </div>
  )
}

interface FormProps {
  initial: string
  /** Whether the user has set a path, so "Find automatically" can undo it. */
  chosen: boolean
  onChoosePath: (path: string) => void
  /** Missing in the larger box, which stays until Claude is found. */
  onCancel?: () => void
}

/** A field for the path, with Find automatically, Cancel and Save. Its value lives only while it is shown. */
function ClaudePathForm({ initial, chosen, onChoosePath, onCancel }: FormProps) {
  const [draft, setDraft] = useState(initial)

  return (
    <form
      className="claude-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (draft.trim() !== '') onChoosePath(draft)
      }}
    >
      <input
        type="text"
        aria-label="Path to Claude"
        placeholder="/Users/you/.local/bin/claude"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <div className="form-actions">
        {chosen && (
          <button type="button" className="btn" onClick={() => onChoosePath('')}>
            Find automatically
          </button>
        )}
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn-primary" disabled={draft.trim() === ''}>
          Save
        </button>
      </div>
    </form>
  )
}
