/**
 * lib/dom.ts — DOM helpers. The ONLY file (with persist/api) that touches document/window/navigator.
 * Also provides the web storage backend injected into lib/persist.ts at app entry.
 */
import type { PersistAdapter } from '@shared/lib/persist'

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

export const pageBody = (): HTMLElement => document.body

/** The address of this site; the desktop app runs from a file and has none. */
export function currentOrigin(): string {
  try {
    return window.location.protocol.startsWith('http') ? window.location.origin : ''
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

/** Network state for the "poor network" banners (navigator.onLine; true when unknown). */
export function isOnline(): boolean {
  try {
    return navigator.onLine !== false
  } catch {
    return true
  }
}

/** Subscribe to online/offline changes. Returns an unsubscribe function. */
export function onNetworkChange(listener: () => void): () => void {
  try {
    window.addEventListener('online', listener)
    window.addEventListener('offline', listener)
    return () => {
      window.removeEventListener('online', listener)
      window.removeEventListener('offline', listener)
    }
  } catch {
    return () => undefined
  }
}

/** Save text as a file download (audit exports). */
export function downloadText(fileName: string, text: string, mime = 'text/csv'): void {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: mime }))
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch {
    /* download blocked by the host — ignore */
  }
}

/** An element by id, or null (for third-party widgets that render into a host element). */
export function elementById(id: string): HTMLElement | null {
  return typeof document === 'undefined' ? null : document.getElementById(id)
}

/** Keeps the keyboard inside a window while it is open; the returned function gives the focus back. */
export function focusInside(box: HTMLElement | null): () => void {
  if (typeof document === 'undefined' || !box) return () => undefined
  const before = document.activeElement as HTMLElement | null
  const all = () => [...box.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea')]
  ;(all().find((x) => /INPUT|SELECT|TEXTAREA/.test(x.tagName)) ?? box).focus()
  const keep = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return
    const list = all()
    if (!list.length) return
    const edge = e.shiftKey ? list[0] : list[list.length - 1]
    if (document.activeElement === edge || !box.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? list[list.length - 1] : list[0]).focus() }
  }
  document.addEventListener('keydown', keep)
  return () => { document.removeEventListener('keydown', keep); before?.focus?.() }
}
/** The heading of a new page gets the focus, so a screen reader says where the person is now. */
export function focusHeading(): void {
  if (typeof document !== 'undefined') document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
}
/** Asks for a photo and, when allowed, the place it is taken. Nothing is asked for before the tap. */
export function pickImage(accept = 'image/*', place = false): Promise<{ file: File; geoLat: number | null; geoLng: number | null } | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.oncancel = () => resolve(null)
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return resolve(null)
      const without = () => resolve({ file, geoLat: null, geoLng: null })
      if (!place || !navigator.geolocation) return without()
      navigator.geolocation.getCurrentPosition((p) => resolve({ file, geoLat: p.coords.latitude, geoLng: p.coords.longitude }), without, { timeout: 4000 })
    }
    input.click()
  })
}
/** A still picture from the first second of a video: the demo keeps that, not the whole file. */
export function videoStill(file: File, width: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    video.muted = true
    video.src = url
    video.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This video cannot be read')) }
    video.onloadeddata = () => { video.currentTime = Math.min(1, video.duration / 2 || 0) }
    video.onseeked = () => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = Math.round((width * video.videoHeight) / (video.videoWidth || width)) || width
      canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.7))
    }
  })
}
