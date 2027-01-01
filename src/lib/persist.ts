/**
 * lib/persist.ts — the storage seam. Callers use `persist.*` and never know which backend runs.
 * The backend is injected once at app entry (`initPersist(localStorageAdapter)` on web — see
 * lib/dom.ts). Keys are namespaced `app:*`. Until a backend is injected, or when it throws
 * (private mode, embedded previews), values live in memory so the session keeps working.
 */
export interface PersistAdapter {
  getItem(key: string): string | null
  /** May answer later (a phone); a promise that fails means the value was not kept. */
  setItem(key: string, value: string): void | Promise<unknown>
  removeItem(key: string): void
  keys(): string[]
}

const NS = 'app:'
const memory = new Map<string, string>()
let adapter: PersistAdapter | null = null
let last: Promise<boolean> = Promise.resolve(true)

/** Inject the platform storage backend (web: localStorageAdapter from lib/dom.ts). */
export function initPersist(next: PersistAdapter | null): void {
  adapter = next
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn()
  } catch {
    return fallback
  }
}

export const persist = {
  get<T>(key: string, fallback: T): T {
    const k = NS + key
    const raw = safe(() => adapter?.getItem(k) ?? null, null) ?? memory.get(k) ?? null
    return raw == null ? fallback : safe(() => JSON.parse(raw) as T, fallback)
  },
  set<T>(key: string, value: T): void {
    const k = NS + key
    const raw = JSON.stringify(value)
    memory.set(k, raw)
    last = safe(() => Promise.resolve(adapter?.setItem(k, raw)).then(() => true, () => false), Promise.resolve(false))
  },
  /** Did the device really keep what was saved last? It says no when its storage is full. */
  kept: (): Promise<boolean> => last,
  remove(key: string): void {
    const k = NS + key
    memory.delete(k)
    safe(() => adapter?.removeItem(k), undefined)
  },
  clearAll(): void {
    for (const k of [...memory.keys()]) if (k.startsWith(NS)) memory.delete(k)
    for (const k of safe(() => adapter?.keys() ?? [], [] as string[])) if (k.startsWith(NS)) safe(() => adapter?.removeItem(k), undefined)
  },
}
