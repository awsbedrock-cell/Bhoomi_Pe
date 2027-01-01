/**
 * lib/clock.ts — the app's time.
 * The sample data belongs to one demo day. The app opens on that day and time runs on from there, so "due tomorrow"
 * stays true however long ago the samples were written. With a real backend (live mode) it is the real time.
 */
import { useEffect, useState } from 'react'
import { persist } from './persist'

/** 20 December 2026, 10:00 in India. */
export const DEMO_DAY = Date.parse('2026-12-20T04:30:00.000Z')
const KEY = 'clock:opened'
const live = Boolean((globalThis as { ERP_LIVE?: unknown }).ERP_LIVE)
let opened = 0

/** Now, in milliseconds. Never call Date.now() anywhere else in the shared code. */
export function nowMs(): number {
  const real = Date.now()
  if (live) return real
  if (!opened) {
    opened = persist.get<number>(KEY, 0) || real
    persist.set(KEY, opened)
  }
  return DEMO_DAY + (real - opened)
}
export const nowIso = (): string => new Date(nowMs()).toISOString()

/** The saved start is read again: after the phone's storage is ready. */
export function reloadClock(): void {
  opened = 0
}
/** Back to the demo day, together with the sample rows. */
export function restartDemoClock(): void {
  opened = Date.now()
  persist.set(KEY, opened)
}

export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(nowMs)
  useEffect(() => {
    const t = setInterval(() => setNow(nowMs()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}

export function mmss(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
