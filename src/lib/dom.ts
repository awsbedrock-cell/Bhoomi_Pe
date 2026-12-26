/**
 * lib/dom.ts — DOM helpers. The ONLY file (with persist/api) that touches document/window/navigator.
 * Also provides the web storage backend injected into lib/persist.ts at app entry.
 */
import type { PersistAdapter } from './persist'

/** Browser localStorage as the persist backend (web target). Returns null when storage is blocked. */
export function localStorageAdapter(): PersistAdapter | null {
  try {
    const s = window.localStorage
    s.setItem('app:__probe', '1')
    s.removeItem('app:__probe')
    return {
      getItem: (k) => s.getItem(k),
      setItem: (k, v) => s.setItem(k, v),
      removeItem: (k) => s.removeItem(k),
      keys: () => Object.keys(s),
    }
  } catch {
    return null
  }
}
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

/** Reads an image file and returns a downscaled JPEG data URL (keeps the in-browser store small). */
export function readImageAsDataUrl(file: File, maxWidth = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('read failed'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('not an image'))
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.72))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

/** Position of a click inside an element, as 0–100 percentages. */
export function clickPercent(e: { clientX: number; clientY: number; currentTarget: Element }): { x: number; y: number } {
  const r = e.currentTarget.getBoundingClientRect()
  return { x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 10, y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 10 }
}
