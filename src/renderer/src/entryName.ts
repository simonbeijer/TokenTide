import type { Entry } from '../../shared/entry'

/** A Project folder's own name, which is what the user knows a Project by. */
export const projectName = (folder: string) => folder.split('/').filter(Boolean).at(-1) ?? folder

/** The name a row shows: `Wake`, or the Project's name. */
export const entryName = (entry: Entry) => (entry.kind === 'Wake' || !entry.run ? 'Wake' : projectName(entry.run.project))
