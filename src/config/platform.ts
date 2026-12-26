/**
 * config/platform.ts — declared targets (static-site-creation rule 14).
 * BhoomiPe ships as a web app (Vite + React). The reference prototype is phone-first (iOS/Android
 * frames); a mobile target can be added later as apps/mobile on the Expo profile without changing
 * the shared contract in src/.
 */
export const PLATFORM_CONFIG = {
  targets: ['web'],
  default: 'web',
} as const

export type PlatformTarget = (typeof PLATFORM_CONFIG.targets)[number]
