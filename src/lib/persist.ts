/**
 * lib/persist.ts — the storage seam. The ONLY file that touches browser storage.
 * Keys are namespaced `app:*`. Storage can be missing or throw (private mode, embedded
 * previews), so every call is guarded and falls back to in-memory values.
 */
const NS = 'app:'
const memory = new Map<string, string>()

function backend(): Storage | null {
  try {
    const s = globalThis.localStorage
    const probe = `${NS}__probe`
    s.setItem(probe, '1')
    s.removeItem(probe)
    return s
  } catch {
    return null
  }
}

export const persist = {
  get<T>(key: string, fallback: T): T {
    const k = NS + key
    try {
      const raw = backend()?.getItem(k) ?? memory.get(k) ?? null
      return raw == null ? fallback : (JSON.parse(raw) as T)
    } catch {
      return fallback
    }
  },
  set<T>(key: string, value: T): void {
    const k = NS + key
    const raw = JSON.stringify(value)
    memory.set(k, raw)
    try {
      backend()?.setItem(k, raw)
    } catch {
      /* storage full or blocked — memory copy keeps the session working */
    }
  },
  remove(key: string): void {
    const k = NS + key
    memory.delete(k)
    try {
      backend()?.removeItem(k)
    } catch {
      /* ignore */
    }
  },
  clearAll(): void {
    for (const k of [...memory.keys()]) if (k.startsWith(NS)) memory.delete(k)
    try {
      const s = backend()
      if (!s) return
      for (const k of Object.keys(s)) if (k.startsWith(NS)) s.removeItem(k)
    } catch {
      /* ignore */
    }
  },
}
