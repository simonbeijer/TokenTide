import type { Entry } from '../../shared/entry'

/** The name a row shows: `Wake`, or the Project folder's own name, which is what the user knows a Project by. */
export const entryName = (entry: Entry) =>
  entry.kind === 'Wake' || !entry.run ? 'Wake' : (entry.run.project.split('/').filter(Boolean).at(-1) ?? entry.run.project)
