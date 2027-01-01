/** components/index.ts — the parts by name, for the page renderer. */
const files = import.meta.glob<{ default: unknown }>('./*.tsx', { eager: true })
export const components = Object.fromEntries(Object.entries(files).map(([path, m]) => [path.slice(2, -4), m.default])) as Record<string, never>
