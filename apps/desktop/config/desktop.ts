/**
 * config/desktop.ts — every desktop shell option in one place: window size, title, menu, what may open outside.
 * Pure data + pure helpers (no `electron` import), so it is unit-tested and the main process stays thin.
 */
export const desktopConfig = {
  appId: 'in.bhoomipe.desktop',
  productName: 'BhoomiPe',
  window: { width: 1280, height: 860, minWidth: 375, minHeight: 600 },
  /** The renderer is the apps/web build, copied here by scripts/copy-renderer.mjs. */
  rendererIndex: 'renderer/index.html',
  /** Only these schemes leave the app (opened in the system browser); everything else is refused. */
  externalSchemes: ['https:', 'mailto:', 'tel:'],
  menu: {
    file: 'File',
    view: 'View',
    reload: 'Reload',
    quit: 'Quit',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    resetZoom: 'Actual size',
    fullScreen: 'Full screen',
    help: 'Help',
    about: 'About BhoomiPe',
  },
} as const

/** Locked-down renderer settings. The gate rejects nodeIntegration true / contextIsolation false. */
export function secureWebPreferences(preloadPath: string) {
  return {
    preload: preloadPath,
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    webSecurity: true,
    spellcheck: true,
  } as const
}

/** Whether a link may be handed to the system browser. */
export function isExternalAllowed(url: string): boolean {
  try {
    return (desktopConfig.externalSchemes as readonly string[]).includes(new URL(url).protocol)
  } catch {
    return false
  }
}

/** In-app navigation stays inside the bundled renderer (file://); the hash router changes only the #fragment. */
export function isInAppNavigation(url: string, rendererUrl: string): boolean {
  try {
    const target = new URL(url)
    const home = new URL(rendererUrl)
    return target.protocol === 'file:' && target.pathname === home.pathname
  } catch {
    return false
  }
}
