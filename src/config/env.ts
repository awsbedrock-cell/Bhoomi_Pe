/**
 * config/env.ts — build-time settings, platform-neutral. Each app fills `globalThis.__BHOOMIPE_ENV__` in its bootstrap
 * before any shared module loads (web: import.meta.env VITE_*, mobile: process.env EXPO_PUBLIC_*, desktop: the web build).
 * Keys are documented in .env.example. Empty values mean "not supplied yet".
 */
export type AppEnv = {
  supportPhone: string
  supportEmail: string
  whatsappNumber: string
  publicBaseUrl: string
  apiBaseUrl: string
  googleClientId: string
  /** 'test' under the test runner (no mock latency), otherwise 'development' or 'production'. */
  mode: string
}

const given = (globalThis as { __BHOOMIPE_ENV__?: Partial<AppEnv> }).__BHOOMIPE_ENV__ ?? {}

export const env: AppEnv = {
  supportPhone: given.supportPhone ?? '',
  supportEmail: given.supportEmail ?? '',
  whatsappNumber: given.whatsappNumber ?? '',
  publicBaseUrl: given.publicBaseUrl ?? '',
  apiBaseUrl: given.apiBaseUrl ?? '',
  googleClientId: given.googleClientId ?? '',
  mode: given.mode ?? 'production',
}
