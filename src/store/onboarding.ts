/**
 * store/onboarding.ts — the sign-up draft and the OTP rules, shared by the sign-up routes
 * (/signup/language → /signup/phone → /signup/otp → /signup/name → /signup/intent → /signup/land).
 * OTP limits come from data/account.ts OTP_RULES (User Onboarding PD-019): code valid 10 minutes,
 * 5 SMS per hour, 3 calls per hour, 5 wrong tries lock the number for 15 minutes on this device.
 * Demo stand-in until the SMS/voice provider exists: any 6-digit code except 000000 is correct.
 */
import { useSyncExternalStore } from 'react'
import { persist } from '../lib/persist'
import { OTP_RULES } from '../data/account'
import { db } from './store'
import { nowMs } from '../lib/clock'

export type SignupDraft = {
  language: string
  mobile: string
  name: string
  termsAccepted: boolean
  intent: '' | 'BUY' | 'SELL' | 'SKIP'
  sellIntent: '' | 'OWN_LAND' | 'ON_BEHALF_OF_OWNER' | 'AS_BROKER'
  inviteId: string
}

export type OtpState = { sentAt: string; sends: string[]; calls: string[]; wrong: number; lockedUntil: string; lastChannel: 'SMS' | 'CALL' }

const DRAFT_KEY = 'signup:draft'
const EMPTY: SignupDraft = { language: 'EN', mobile: '', name: '', termsAccepted: false, intent: '', sellIntent: '', inviteId: '' }
let draft: SignupDraft = persist.get<SignupDraft>(DRAFT_KEY, EMPTY)
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Re-read the saved sign-up draft once an asynchronous storage backend is ready (mobile). */
export function reloadDraftFromStorage(): void {
  draft = persist.get<SignupDraft>(DRAFT_KEY, EMPTY)
  emit()
}

export function updateDraft(patch: Partial<SignupDraft>): void {
  draft = { ...draft, ...patch }
  persist.set(DRAFT_KEY, draft)
  emit()
}
export const draftNow = (): SignupDraft => draft
export function clearDraft(): void {
  draft = EMPTY
  persist.remove(DRAFT_KEY)
  emit()
}
export function useDraft(): SignupDraft {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => draft)
}

const HOUR = 3_600_000
const otpKey = (mobile: string) => `otp:${mobile}`
const fresh = (): OtpState => ({ sentAt: '', sends: [], calls: [], wrong: 0, lockedUntil: '', lastChannel: 'SMS' })
export function otpState(mobile: string): OtpState {
  return persist.get<OtpState>(otpKey(mobile), fresh())
}
function saveOtp(mobile: string, s: OtpState) {
  persist.set(otpKey(mobile), s)
  emit()
}
const inLastHour = (list: string[], now: number) => list.filter((t) => now - Date.parse(t) < HOUR)

export type OtpView = {
  secondsLeft: number
  expired: boolean
  locked: boolean
  lockMinutesLeft: number
  sendsLeft: number
  callsLeft: number
  wrong: number
  triesLeft: number
  channel: 'SMS' | 'CALL'
}

export function otpView(mobile: string, now: number = nowMs()): OtpView {
  const s = otpState(mobile)
  const sentAt = Date.parse(s.sentAt)
  const secondsLeft = Number.isNaN(sentAt) ? 0 : Math.max(0, Math.round((sentAt + OTP_RULES.validityMinutes * 60_000 - now) / 1000))
  const lockedUntil = Date.parse(s.lockedUntil)
  const locked = !Number.isNaN(lockedUntil) && lockedUntil > now
  return {
    secondsLeft,
    expired: !Number.isNaN(sentAt) && secondsLeft === 0,
    locked,
    lockMinutesLeft: locked ? Math.min(OTP_RULES.lockMinutes, Math.ceil((lockedUntil - now) / 60_000)) : 0,
    sendsLeft: Math.max(0, OTP_RULES.maxSendsPerHour - inLastHour(s.sends, now).length),
    callsLeft: Math.max(0, OTP_RULES.maxCallsPerHour - inLastHour(s.calls, now).length),
    wrong: s.wrong,
    triesLeft: Math.max(0, OTP_RULES.maxWrongTries - s.wrong),
    channel: s.lastChannel,
  }
}

export type SendResult = { ok: true } | { ok: false; reason: 'SMS_LIMIT' | 'CALL_LIMIT' | 'LOCKED' }

/** Send a new code by SMS (or read it out by phone call). A new code replaces the old one and restarts the timer. */
export function sendOtp(mobile: string, channel: 'SMS' | 'CALL' = 'SMS', now: number = nowMs()): SendResult {
  const s = otpState(mobile)
  const v = otpView(mobile, now)
  if (v.locked && channel === 'SMS') return { ok: false, reason: 'LOCKED' }
  if (channel === 'SMS' && v.sendsLeft === 0) return { ok: false, reason: 'SMS_LIMIT' }
  if (channel === 'CALL' && v.callsLeft === 0) return { ok: false, reason: 'CALL_LIMIT' }
  const at = new Date(now).toISOString()
  saveOtp(mobile, { ...s, sentAt: at, lastChannel: channel, sends: channel === 'SMS' ? [...inLastHour(s.sends, now), at] : s.sends, calls: channel === 'CALL' ? [...inLastHour(s.calls, now), at] : s.calls })
  return { ok: true }
}

export type VerifyResult = { ok: true; accountId: string } | { ok: false; reason: 'WRONG' | 'EXPIRED' | 'LOCKED' | 'FORMAT'; triesLeft: number }

/** Check a code. An account is never created here — only after name and terms (PD-001). */
export function verifyOtp(mobile: string, code: string, now: number = nowMs()): VerifyResult {
  const v = otpView(mobile, now)
  if (v.locked) return { ok: false, reason: 'LOCKED', triesLeft: 0 }
  if (v.expired) return { ok: false, reason: 'EXPIRED', triesLeft: v.triesLeft }
  if (!new RegExp(`^\\d{${OTP_RULES.length}}$`).test(code)) return { ok: false, reason: 'FORMAT', triesLeft: v.triesLeft }
  const s = otpState(mobile)
  if (/^0+$/.test(code)) {
    const wrong = s.wrong + 1
    const lock = wrong >= OTP_RULES.maxWrongTries ? new Date(now + OTP_RULES.lockMinutes * 60_000).toISOString() : s.lockedUntil
    saveOtp(mobile, { ...s, wrong, lockedUntil: lock })
    return { ok: false, reason: wrong >= OTP_RULES.maxWrongTries ? 'LOCKED' : 'WRONG', triesLeft: Math.max(0, OTP_RULES.maxWrongTries - wrong) }
  }
  saveOtp(mobile, fresh())
  const existing = db.all('account').find((a) => a.mobile === mobile && a.status !== 'DELETED')
  return { ok: true, accountId: existing ? existing.id : '' }
}

/** Live OTP view; `now` comes from the screen's clock so the countdown re-renders every second. */
export function useOtp(mobile: string, now: number): OtpView {
  useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => JSON.stringify(otpState(mobile)))
  return otpView(mobile, now)
}
