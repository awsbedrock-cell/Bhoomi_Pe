/**
 * env-setup.ts — hands Vite's build-time env (VITE_*) to the shared, platform-neutral config/env.ts.
 * Imported first by bootstrap.ts, so it runs before any shared module reads `env`.
 */
;(globalThis as { __BHOOMIPE_ENV__?: Record<string, string> }).__BHOOMIPE_ENV__ = {
  supportPhone: import.meta.env.VITE_SUPPORT_PHONE ?? '',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL ?? '',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER ?? '',
  publicBaseUrl: import.meta.env.VITE_PUBLIC_BASE_URL ?? '',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
  mode: import.meta.env.MODE,
}

export {}
