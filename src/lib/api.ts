/**
 * lib/api.ts — the API seam. Phase 1 static site: every call resolves against the
 * in-browser mock store (src/store). When the real backend exists, replace the body of
 * `request` with a network call — screens and the store never change.
 * Keeps a pending-request counter so the shell's TopProgress bar shows while anything loads.
 */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; status: number }

export const API_BASE: string = import.meta.env.VITE_API_BASE_URL ?? ''

/** Simulated latency so loading states are exercised (0 in tests). */
export const MOCK_LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 180

let pending = 0
const listeners = new Set<(n: number) => void>()
const emit = () => listeners.forEach((l) => l(pending))

/** Subscribe to the number of requests in flight. Returns an unsubscribe function. */
export function subscribePending(listener: (n: number) => void): () => void {
  listeners.add(listener)
  listener(pending)
  return () => listeners.delete(listener)
}

export function pendingCount(): number {
  return pending
}

/** Simulated request: resolves the handler after a short delay so UI loading states are exercised. */
export function request<T>(handler: () => T, latencyMs: number = MOCK_LATENCY_MS): Promise<ApiResult<T>> {
  pending++
  emit()
  return new Promise((resolve) => {
    setTimeout(() => {
      try {
        resolve({ ok: true, data: handler() })
      } catch (e) {
        resolve({ ok: false, error: e instanceof Error ? e.message : String(e), status: 422 })
      } finally {
        pending--
        emit()
      }
    }, latencyMs)
  })
}
