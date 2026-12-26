/**
 * env-setup.ts — hands Expo's public build-time env (EXPO_PUBLIC_*) to the shared, platform-neutral config/env.ts.
 * Imported first by app/_layout.tsx, so it runs before any shared module reads `env`. Keys: see .env.example.
 */
;(globalThis as { __BHOOMIPE_ENV__?: Record<string, string> }).__BHOOMIPE_ENV__ = {
  supportPhone: process.env.EXPO_PUBLIC_SUPPORT_PHONE ?? '',
  supportEmail: process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? '',
  whatsappNumber: process.env.EXPO_PUBLIC_WHATSAPP_NUMBER ?? '',
  publicBaseUrl: process.env.EXPO_PUBLIC_PUBLIC_BASE_URL ?? '',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',
  googleClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '',
  mode: process.env.NODE_ENV ?? 'production',
}

export {}
