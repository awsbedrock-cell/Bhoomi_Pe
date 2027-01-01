/** store/draft.ts — answers of a form with several pages, kept on this device until the last page sends them. */
import { useSyncExternalStore } from 'react'
import { persist } from '../lib/persist'

export type DraftValues = Record<string, unknown>
const all = new Map<string, DraftValues>()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const EMPTY: DraftValues = {}

export function draftOf(name: string): DraftValues {
  if (!all.has(name)) all.set(name, persist.get<DraftValues>(`draft:${name}`, EMPTY))
  return all.get(name) ?? EMPTY
}
export function saveDraft(name: string, patch: DraftValues): void {
  all.set(name, { ...draftOf(name), ...patch })
  persist.set(`draft:${name}`, all.get(name))
  emit()
}
/** Kept only while the app is open: closing it forgets this. */
export function holdOpen(name: string, patch: DraftValues): void {
  all.set(name, { ...draftOf(name), ...patch })
  emit()
}
export function dropDraft(name: string): void {
  all.set(name, EMPTY)
  persist.remove(`draft:${name}`)
  emit()
}
/** Mobile reads saved data after start; call this once it is there. */
export function reloadDrafts(): void {
  all.clear()
  emit()
}
export const useDraft = (name: string): DraftValues => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => draftOf(name))
