/**
 * preload.ts — the ONLY bridge between the renderer and the desktop shell. Exposes `desktopApi` through
 * contextBridge (contextIsolation on, nodeIntegration off, sandbox on). The renderer reads it via lib/desktop.ts.
 */
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('desktopApi', {
  platform: process.platform,
  version: (): Promise<string> => ipcRenderer.invoke('desktop:version'),
  openExternal: (url: string): Promise<boolean> => ipcRenderer.invoke('desktop:open-external', url),
})
