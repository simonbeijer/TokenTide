import { useEffect, useState } from 'react'

/** The Project folders to choose from, and the "New…" button's folder picker, which sets the chosen folder. */
export function useProjects(onChosen: (folder: string) => void) {
  const [projects, setProjects] = useState<string[]>([])

  useEffect(() => {
    void window.tokentide.listProjects().then(setProjects)
  }, [])

  const chooseProject = async () => {
    const folder = await window.tokentide.chooseProject()
    if (!folder) return
    setProjects(await window.tokentide.listProjects())
    onChosen(folder)
  }

  return { projects, chooseProject: () => void chooseProject() }
}
