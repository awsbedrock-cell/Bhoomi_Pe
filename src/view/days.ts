/** view/days.ts — the days and times a person can tap for a visit: tomorrow until the window Admin set. */
import { useState } from 'react'
import { nowMs } from '../lib/clock'
import { t } from '../lib/i18n'
import { db } from '../store/store'
import { dateText } from './text'
import type { Option } from './types'

const TIMES = ['08:00', '10:00', '12:00', '15:00', '17:00']
const two = (n: number) => String(n).padStart(2, '0')
const dayKey = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
export function useDayChoice(value: string, onPick?: (v: string) => void): { days: Option[]; times: Option[]; day: string; time: string; words: string; setDay: (v: string) => void; setTime: (v: string) => void } {
  const now = value ? new Date(value) : null
  const ok = now && !Number.isNaN(now.getTime())
  const [half, setHalf] = useState({ day: ok ? dayKey(now) : '', time: ok ? `${two(now.getHours())}:${two(now.getMinutes())}` : '' })
  const span = Number(db.all('appSetting')[0]?.visitWindowDays ?? 14)
  const days = Array.from({ length: span }, (_, i) => new Date(nowMs() + (i + 1) * 86_400_000)).map((d, i) => ({ value: dayKey(d), label: i === 0 ? t('Tomorrow') : dateText(d.toISOString()) }))
  const choose = (next: { day: string; time: string }) => {
    setHalf(next)
    if (next.day && next.time) onPick?.(new Date(`${next.day}T${next.time}:00`).toISOString())
  }
  if (half.day && !days.some((d) => d.value === half.day)) days.unshift({ value: half.day, label: dateText(`${half.day}T12:00:00`) })
  const times = (half.time && !TIMES.includes(half.time) ? [half.time, ...TIMES] : TIMES).map((x) => ({ value: x, label: new Date(`2026-01-01T${x}:00`).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) }))
  return { days, times, day: half.day, time: half.time, words: half.day && half.time ? dateText(new Date(`${half.day}T${half.time}:00`).toISOString(), true) : '', setDay: (day) => choose({ ...half, day }), setTime: (time) => choose({ ...half, time }) }
}
