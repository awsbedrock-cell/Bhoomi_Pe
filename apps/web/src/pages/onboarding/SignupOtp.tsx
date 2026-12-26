import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { OTP_RULES } from '@shared/data/account'
import { personas } from '@shared/data/persona'
import { fill } from '@shared/lib/format'
import { isOnline, onNetworkChange } from '../../lib/dom'
import { mmss, useNow } from '@shared/lib/clock'
import { S } from '@shared/strings/en'
import { db } from '@shared/store/store'
import { sendOtp, updateDraft, useDraft, useOtp, verifyOtp } from '@shared/store/onboarding'
import { takeReturnTo, useSession } from '@shared/store/session'
import { hydrateLive, liveMode, requestOtp, verifyOtp as liveVerifyOtp } from '@shared/platform/live'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'

/**
 * Sign-up step 3: the OTP. Code valid 10 minutes, 5 SMS per hour, a phone call instead, 5 wrong tries lock
 * the number for 15 minutes on this device, and a weak-network notice (PD-019). Existing numbers sign in here;
 * a new number goes on to name and terms — no account exists before that (BR-001).
 */
export default function SignupOtp() {
  const draft = useDraft()
  const session = useSession()
  const navigate = useNavigate()
  const now = useNow()
  const otp = useOtp(draft.mobile, now)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [online, setOnline] = useState(isOnline())
  const [busy, setBusy] = useState(false)
  useEffect(() => onNetworkChange(() => setOnline(isOnline())), [])
  if (!draft.mobile) {
    return (
      <OnboardingFrame title={S.onboarding.otpTitle} backTo="/signup/phone">
        <Link to="/signup/phone" className="font-bold text-primary underline">
          {S.onboarding.changeNumber}
        </Link>
      </OnboardingFrame>
    )
  }
  const language = brand.languages.find((l) => l.code === draft.language)?.label ?? draft.language
  /** A verified number: existing account signs in, a new one goes on to name and terms. */
  const verified = (accountId: string) => {
    if (!accountId) return navigate('/signup/name')
    const acc = db.get('account', accountId)!
    if (acc.status === 'SUSPENDED') return navigate('/signed-out/suspended')
    const journeys = acc.journeys as string[]
    const demo = personas.find((p) => p.accountId === acc.id)
    const role = journeys.includes('SELLER') ? 'SELLER' : journeys.includes('BROKER') ? 'BROKER' : 'BUYER'
    if (demo) session.setPersona(demo.id)
    else session.signInAccount(acc.id, role)
    updateDraft({ name: String(acc.name) })
    if (journeys.length > 1) return navigate('/continue-as')
    navigate(takeReturnTo() || '/dashboard')
  }
  const submit = () => {
    setNotice('')
    if (!online) return setError(S.onboarding.otpOffline)
    if (liveMode) {
      // Live mode: the platform checks the code; its rows are then hydrated and the account looked up by number.
      setBusy(true)
      liveVerifyOtp(draft.mobile, code)
        .then(async () => {
          await hydrateLive()
          const acc = db.all('account').find((a) => a.mobile === draft.mobile && a.status !== 'DELETED')
          verified(acc ? acc.id : '')
        })
        .catch((x: unknown) => {
          setCode('')
          setError(x instanceof Error ? x.message : String(x))
        })
        .finally(() => setBusy(false))
      return
    }
    const r = verifyOtp(draft.mobile, code)
    if (!r.ok) {
      setCode('')
      if (r.reason === 'FORMAT') return setError(S.onboarding.otpFormat)
      if (r.reason === 'EXPIRED') return setError(fill(S.onboarding.otpExpired, { minutes: OTP_RULES.validityMinutes }))
      if (r.reason === 'LOCKED') return setError('')
      return setError(fill(S.onboarding.otpWrong, { left: r.triesLeft }))
    }
    verified(r.accountId)
  }
  const resend = (channel: 'SMS' | 'CALL') => {
    setError('')
    const r = sendOtp(draft.mobile, channel)
    if (!r.ok) return setError(r.reason === 'CALL_LIMIT' ? S.onboarding.otpCallLimit : S.onboarding.otpSmsLimit)
    if (liveMode && channel === 'SMS') {
      requestOtp(draft.mobile)
        .then(() => setNotice(S.onboarding.otpResent))
        .catch((x: unknown) => setError(x instanceof Error ? x.message : String(x)))
      return
    }
    setNotice(channel === 'CALL' ? fill(S.onboarding.otpCalling, { mobile: draft.mobile, language }) : S.onboarding.otpResent)
  }
  return (
    <OnboardingFrame
      step={3}
      total={4}
      backTo="/signup/phone"
      title={S.onboarding.otpTitle}
      body={fill(S.onboarding.otpBody, { mobile: draft.mobile, channel: otp.channel === 'CALL' ? S.onboarding.otpChannelCall : S.onboarding.otpChannelSms })}
      footer={
        <>
          <Button className="w-full" onClick={submit} disabled={otp.locked || busy} data-testid="verify-otp">
            {S.onboarding.otpVerify}
          </Button>
          <div className="flex flex-wrap justify-center gap-s2">
            <Button variant="ghost" size="sm" onClick={() => resend('SMS')} disabled={otp.locked || otp.sendsLeft === 0} data-testid="resend-otp">
              {S.onboarding.otpResend}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => resend('CALL')} disabled={otp.callsLeft === 0} data-testid="call-otp">
              {S.onboarding.otpCall}
            </Button>
          </div>
          <Link to="/signup/phone" className="block text-center text-sm text-content-subtle underline">
            {S.onboarding.changeNumber}
          </Link>
        </>
      }
    >
      {!online ? <Alert tone="warning">{S.onboarding.otpOffline}</Alert> : null}
      {otp.locked ? <Alert tone="warning">{fill(S.onboarding.otpLocked, { minutes: otp.lockMinutesLeft })}</Alert> : null}
      {!otp.locked && otp.sendsLeft === 0 ? <Alert tone="warning">{S.onboarding.otpSmsLimit}</Alert> : null}
      {otp.expired && !otp.locked ? <Alert tone="warning">{fill(S.onboarding.otpExpired, { minutes: OTP_RULES.validityMinutes })}</Alert> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <TextField id="signup-otp" label={S.onboarding.otpLabel} inputMode="numeric" value={code} onChange={(v) => setCode(v.replace(/\D/g, '').slice(0, OTP_RULES.length))} disabled={otp.locked} required />
      </form>
      {!otp.expired && otp.secondsLeft > 0 ? <p className="text-sm text-content-subtle" data-testid="otp-timer">{fill(S.onboarding.otpTimer, { time: mmss(otp.secondsLeft) })}</p> : null}
      {liveMode ? null : <p className="text-xs text-content-subtle">{S.onboarding.otpDemo}</p>}
    </OnboardingFrame>
  )
}
