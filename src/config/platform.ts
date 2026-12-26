/**
 * config/platform.ts — declared targets (static-site-creation rule 14). One shared contract (src/), three apps:
 *   web     → apps/web      Vite + React + Tailwind, react-router route map
 *   mobile  → apps/mobile   Expo + expo-router + NativeWind, app/ route map generated from the web route map
 *   desktop → apps/desktop  Electron shell over the apps/web build
 */
export const PLATFORM_CONFIG = {
  targets: ['web', 'mobile', 'desktop'],
  default: 'web',
} as const

export type PlatformTarget = (typeof PLATFORM_CONFIG.targets)[number]
