/**
 * lib/desktop.ts — the renderer-side desktop seam. The preload exposes `desktopApi`; UI code that wants a desktop
 * feature calls these helpers and never touches `window.desktopApi` or `electron` itself. In a plain browser
 * (no desktop shell) every helper falls back safely.
 */
export type DesktopApi = {
  platform: string
  version: () => Promise<string>
  openExternal: (url: string) => Promise<boolean>
}

export function desktopApi(): DesktopApi | null {
  return (globalThis as { desktopApi?: DesktopApi }).desktopApi ?? null
}

export const isDesktop = (): boolean => desktopApi() !== null

export async function appVersion(): Promise<string> {
  return (await desktopApi()?.version()) ?? ''
}

export async function openExternal(url: string): Promise<boolean> {
  const api = desktopApi()
  return api ? api.openExternal(url) : false
}
