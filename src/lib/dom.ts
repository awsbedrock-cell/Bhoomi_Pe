/**
 * lib/dom.ts — DOM helpers. The ONLY file (with persist/api) that touches document/window/navigator.
 */
export function setDocumentTitle(title: string): void {
  if (typeof document !== 'undefined') document.title = title
}

export function setDarkMode(on: boolean): void {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', on)
}

export function prefersDark(): boolean {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  } catch {
    return false
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function openExternal(url: string): void {
  try {
    window.open(url, '_blank', 'noopener,noreferrer')
  } catch {
    /* blocked by the host — ignore */
  }
}

export function scrollToTop(): void {
  try {
    window.scrollTo({ top: 0 })
  } catch {
    /* ignore */
  }
}

export function onKey(key: string, handler: () => void): () => void {
  const fn = (e: KeyboardEvent) => {
    if (e.key === key) handler()
  }
  window.addEventListener('keydown', fn)
  return () => window.removeEventListener('keydown', fn)
}

export function currentOrigin(): string {
  try {
    return window.location.origin
  } catch {
    return ''
  }
}

export function rootElement(id = 'root'): HTMLElement | null {
  return typeof document === 'undefined' ? null : document.getElementById(id)
}
