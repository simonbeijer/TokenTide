import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import { channels, type StatusValues, type TokenTideApi } from '../shared/api'
import type { Entry } from '../shared/entry'

const api: TokenTideApi = {
  listEntries: () => ipcRenderer.invoke(channels.listEntries),
  addWake: (start, options) => ipcRenderer.invoke(channels.addWake, start, options),
  addRun: (start, options) => ipcRenderer.invoke(channels.addRun, start, options),
  listProjects: () => ipcRenderer.invoke(channels.listProjects),
  chooseProject: () => ipcRenderer.invoke(channels.chooseProject),
  editEntry: (id, submission) => ipcRenderer.invoke(channels.editEntry, id, submission),
  stopEntry: (id) => ipcRenderer.invoke(channels.stopEntry, id),
  removeEntry: (id) => ipcRenderer.invoke(channels.removeEntry, id),
  openOutput: (id) => ipcRenderer.invoke(channels.openOutput, id),
  clear: () => ipcRenderer.invoke(channels.clear),
  onEntriesChanged(listener) {
    const handler = (_event: IpcRendererEvent, entries: Entry[]) => listener(entries)
    ipcRenderer.on(channels.entriesChanged, handler)
    return () => ipcRenderer.removeListener(channels.entriesChanged, handler)
  },
  getClaude: () => ipcRenderer.invoke(channels.getClaude),
  setClaudePath: (path) => ipcRenderer.invoke(channels.setClaudePath, path),
  getStatusValues: () => ipcRenderer.invoke(channels.getStatusValues),
  onStatusValuesChanged(listener) {
    const handler = (_event: IpcRendererEvent, values: StatusValues) => listener(values)
    ipcRenderer.on(channels.statusValuesChanged, handler)
    return () => ipcRenderer.removeListener(channels.statusValuesChanged, handler)
  },
  setWindowEnd: (clock) => ipcRenderer.invoke(channels.setWindowEnd, clock),
  setWeeklyReset: (reset) => ipcRenderer.invoke(channels.setWeeklyReset, reset),
  fitHeight: (height) => ipcRenderer.send(channels.fitHeight, height)
}

contextBridge.exposeInMainWorld('tokentide', api)
