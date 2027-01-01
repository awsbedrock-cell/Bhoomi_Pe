/** lib/nav.ts — the navigation seam: shared code says where to go, each app says how (react-router, expo-router). */
export type Navigator = { go: (to: string) => void; replace: (to: string) => void; back: (fallback: string) => void }
let app: Navigator = { go: () => undefined, replace: () => undefined, back: () => undefined }
export const setNavigator = (n: Navigator): void => { app = n }
export const nav: Navigator = { go: (to) => app.go(to), replace: (to) => app.replace(to), back: (f) => app.back(f) }
