/**
 * lib/api.ts — the API seam. Phase 1 static site: every call resolves against the
 * in-browser mock store (src/store). When the real backend exists, replace the body of
 * `request` with a network call — screens and the store never change.
 */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; status: number }

export const API_BASE: string = import.meta.env.VITE_API_BASE_URL ?? ''

/** Simulated request: resolves the handler on the next tick so UI loading states are exercised. */
export function request<T>(handler: () => T): Promise<ApiResult<T>> {
  return new Promise((resolve) => {
    setTimeout(() => {
      try {
        resolve({ ok: true, data: handler() })
      } catch (e) {
        resolve({ ok: false, error: e instanceof Error ? e.message : String(e), status: 422 })
      }
    }, 0)
  })
}
