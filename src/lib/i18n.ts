/**
 * lib/i18n.ts — English, Hindi and Odia. The English text is the key, so a text that has no translation yet
 * shows in English instead of breaking. `{name}` places are filled after translating.
 */
import { useSyncExternalStore } from 'react'
import { persist } from './persist'
import { hi } from '../strings/hi'
import { or } from '../strings/or'

export type Language = 'EN' | 'HI' | 'OD'
export const LANGUAGES: readonly { value: Language; label: string; english: string }[] = [
  { value: 'EN', label: 'English', english: 'English' },
  { value: 'HI', label: 'हिन्दी', english: 'Hindi' },
  { value: 'OD', label: 'ଓଡ଼ିଆ', english: 'Odia' },
]
const books: Record<Language, Record<string, string>> = { EN: {}, HI: hi, OD: or }

const KEY = 'language'
let current: Language = persist.get<Language>(KEY, 'EN')
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const getLanguage = (): Language => current
export function setLanguage(next: string): void {
  current = next === 'HI' || next === 'OD' ? next : 'EN'
  persist.set(KEY, current)
  emit()
}
/** Mobile reads saved data after start; call this once it is there. */
export function reloadLanguage(): void {
  current = persist.get<Language>(KEY, 'EN')
  emit()
}
export const useLanguage = (): Language => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => current)

/** Texts made by the store are already filled ("Lead: Priya"), so the key with its places is found by shape. */
type Shape = { test: RegExp; names: string[]; text: string }
const shapes: Partial<Record<Language, Shape[]>> = {}
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
function shapesOf(lang: Language): Shape[] {
  return (shapes[lang] ??= Object.entries(books[lang]).filter(([k]) => k.includes('{') && k.replace(/\{\w+\}/g, '').trim().length > 5).map(([k, text]) => {
    const names = [...k.matchAll(/\{(\w+)\}/g)].map((m) => m[1])
    return { test: new RegExp(`^${k.split(/\{\w+\}/).map(escape).join('(.+?)')}$`, 's'), names, text }
  }))
}

const put = (text: string, vars: Record<string, unknown>) => text.replace(/\{(\w+)\}/g, (whole, k: string) => (k in vars ? String(vars[k] ?? '') : whole))

export function t(english: unknown, vars?: Record<string, unknown>): string {
  const key = String(english ?? '')
  if (!key) return ''
  let text = key
  if (current !== 'EN') {
    const exact = books[current][key]
    if (exact) text = exact
    else if (!vars) {
      for (const s of shapesOf(current)) {
        const m = s.test.exec(key)
        if (m) return put(s.text, Object.fromEntries(s.names.map((n, i) => [n, m[i + 1]])))
      }
    }
  }
  return vars ? put(text, vars) : text
}
