import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { OTP_RULES } from '@shared/data/account'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db, useRecord, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { sendOtp, verifyOtp } from '@shared/store/onboarding'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'

/** Verified sellers and brokers inactive for 12 months (configurable) confirm their number again (PD-030). */
export default function Reverify() {
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const account = useRecord('account', persona.accountId)
  const months = Number(useRows('appSetting')[0]?.reverifyMonths ?? 12)
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const mobile = String(account?.mobile ?? '')
  return (
    <OnboardingFrame
      title={S.returning.reverifyTitle}
      body={fill(S.returning.reverifyBody, { brand: brand.name, months })}
      footer={
        !sent ? (
          <Button className="w-full" disabled={!mobile} onClick={() => { const r = sendOtp(mobile, 'SMS'); setSent(r.ok); setError(r.ok ? '' : S.onboarding.otpSmsLimit) }}>
            {S.returning.reverifyAction}
          </Button>
        ) : (
          <Button
            className="w-full"
            onClick={() => {
              const r = verifyOtp(mobile, code)
              if (!r.ok) return setError(r.reason === 'WRONG' ? fill(S.onboarding.otpWrong, { left: r.triesLeft }) : S.onboarding.otpFormat)
              if (account) db.update('account', account.id, { lastActiveAt: new Date().toISOString() }, actor)
              navigate('/dashboard')
            }}
          >
            {S.onboarding.otpVerify}
          </Button>
        )
      }
    >
      {sent ? <TextField id="reverify-otp" label={S.onboarding.otpLabel} inputMode="numeric" value={code} onChange={(v) => setCode(v.replace(/\D/g, '').slice(0, OTP_RULES.length))} /> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </OnboardingFrame>
  )
}
