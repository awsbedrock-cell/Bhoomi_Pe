/**
 * main.ts — window, menu and app lifecycle for the BhoomiPe desktop app. NO screens here: the window loads the
 * apps/web build (renderer/index.html), which is the same React app with its HashRouter route map.
 */
import { app, BrowserWindow, Menu, ipcMain, shell } from 'electron'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { desktopConfig, isExternalAllowed, isInAppNavigation, secureWebPreferences } from '../config/desktop'

const appRoot = path.join(__dirname, '..', '..')
const rendererFile = path.join(appRoot, desktopConfig.rendererIndex)
const rendererUrl = pathToFileURL(rendererFile).toString()

function buildMenu(): Menu {
  const m = desktopConfig.menu
  return Menu.buildFromTemplate([
    { label: m.file, submenu: [{ label: m.reload, role: 'reload' }, { type: 'separator' }, { label: m.quit, role: 'quit' }] },
    {
      label: m.view,
      submenu: [
        { label: m.zoomIn, role: 'zoomIn' },
        { label: m.zoomOut, role: 'zoomOut' },
        { label: m.resetZoom, role: 'resetZoom' },
        { type: 'separator' },
        { label: m.fullScreen, role: 'togglefullscreen' },
      ],
    },
    { label: m.help, submenu: [{ label: m.about, role: 'about' }] },
  ])
}

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    ...desktopConfig.window,
    title: desktopConfig.productName,
    show: false,
    webPreferences: secureWebPreferences(path.join(__dirname, 'preload.js')),
  })
  win.once('ready-to-show', () => win.show())
  // New windows never open inside the app: allowed schemes go to the system browser, the rest are refused.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalAllowed(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    if (isInAppNavigation(url, rendererUrl)) return
    event.preventDefault()
    if (isExternalAllowed(url)) void shell.openExternal(url)
  })
  void win.loadFile(rendererFile)
  return win
}

ipcMain.handle('desktop:version', () => app.getVersion())
ipcMain.handle('desktop:open-external', async (_e, url: string) => {
  if (!isExternalAllowed(url)) return false
  await shell.openExternal(url)
  return true
})

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows()
    if (win) {
      if (win.isMinimized()) win.restore()
      win.focus()
    }
  })
  void app.whenReady().then(() => {
    app.setName(desktopConfig.productName)
    Menu.setApplicationMenu(buildMenu())
    createWindow()
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
