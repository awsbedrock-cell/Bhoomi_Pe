import { beforeEach, describe, expect, it } from 'vitest'
import { OTP_RULES } from '../../src/data/account'
import { otpView, sendOtp, verifyOtp } from '../../src/store/onboarding'
import { persist } from '../../src/lib/persist'
import { db } from '../../src/store/store'

const T0 = Date.parse('2026-12-20T10:00:00Z')

describe('OTP rules (User Onboarding PD-019)', () => {
  beforeEach(() => { persist.clearAll(); db.reset() })
  it('a code works for 10 minutes, then expires', () => {
    sendOtp('9876500001', 'SMS', T0)
    expect(otpView('9876500001', T0 + 60_000).expired).toBe(false)
    expect(verifyOtp('9876500001', '123456', T0 + OTP_RULES.validityMinutes * 60_000 + 1000)).toMatchObject({ ok: false, reason: 'EXPIRED' })
  })
  it('5 wrong tries lock the number for 15 minutes', () => {
    sendOtp('9876500002', 'SMS', T0)
    for (let i = 0; i < OTP_RULES.maxWrongTries - 1; i++) expect(verifyOtp('9876500002', '000000', T0 + i)).toMatchObject({ ok: false, reason: 'WRONG' })
    expect(verifyOtp('9876500002', '000000', T0 + 10)).toMatchObject({ ok: false, reason: 'LOCKED' })
    expect(otpView('9876500002', T0 + 60_000).locked).toBe(true)
    expect(otpView('9876500002', T0 + OTP_RULES.lockMinutes * 60_000 + 1000).locked).toBe(false)
  })
  it('at most 5 SMS and 3 calls per hour', () => {
    for (let i = 0; i < OTP_RULES.maxSendsPerHour; i++) expect(sendOtp('9876500003', 'SMS', T0 + i).ok).toBe(true)
    expect(sendOtp('9876500003', 'SMS', T0 + 10)).toEqual({ ok: false, reason: 'SMS_LIMIT' })
    for (let i = 0; i < OTP_RULES.maxCallsPerHour; i++) expect(sendOtp('9876500003', 'CALL', T0 + 20 + i).ok).toBe(true)
    expect(sendOtp('9876500003', 'CALL', T0 + 30)).toEqual({ ok: false, reason: 'CALL_LIMIT' })
    expect(sendOtp('9876500003', 'SMS', T0 + 3_600_001 + 10).ok).toBe(true)
  })
  it('a correct code never creates an account (BR-001) and finds an existing one', () => {
    const before = db.all('account').length
    sendOtp('9876500004', 'SMS', T0)
    expect(verifyOtp('9876500004', '482913', T0 + 1000)).toEqual({ ok: true, accountId: '' })
    expect(db.all('account').length).toBe(before)
    const existing = db.all('account').find((a) => a.status === 'ACTIVE')!
    sendOtp(String(existing.mobile), 'SMS', T0)
    expect(verifyOtp(String(existing.mobile), '482913', T0 + 1000)).toEqual({ ok: true, accountId: existing.id })
  })
})
