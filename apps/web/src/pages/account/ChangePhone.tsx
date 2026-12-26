import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { accountSpec, OTP_RULES } from '@shared/data/account'
import { validateField } from '@shared/lib/validation'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db, useRecord } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { sendOtp, verifyOtp } from '@shared/store/onboarding'
import { changePhone } from '@shared/store/workflows'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'

/** Verify the new number by OTP, refuse numbers that have an account, tell the old number (PD-026). */
export default function ChangePhone() {
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const account = useRecord('account', persona.accountId)
  const [mobile, setMobile] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const clean = mobile.replace(/\D/g, '').slice(-10)
  return (
    <OnboardingFrame
      backTo="/account"
      title={S.profile.changePhoneTitle}
      body={S.profile.changePhoneBody}
      footer={
        !sent ? (
          <Button
            className="w-full"
            onClick={() => {
              const v = validateField('mobile', clean, accountSpec.mobile)
              if (v) return setError(v)
              if (db.all('account').some((a) => a.mobile === clean && a.id !== account?.id && a.status !== 'DELETED')) return setError(S.profile.phoneTaken)
              const r = sendOtp(clean, 'SMS')
              if (!r.ok) return setError(S.onboarding.otpSmsLimit)
              setError('')
              setSent(true)
            }}
          >
            {S.profile.sendCode}
          </Button>
        ) : (
          <Button
            className="w-full"
            onClick={() => {
              const r = verifyOtp(clean, code)
              if (!r.ok) return setError(r.reason === 'WRONG' ? fill(S.onboarding.otpWrong, { left: r.triesLeft }) : r.reason === 'EXPIRED' ? fill(S.onboarding.otpExpired, { minutes: OTP_RULES.validityMinutes }) : S.onboarding.otpFormat)
              if (!account) return
              const res = changePhone(account.id, clean, actor)
              if (!res.ok) return setError(Object.values(res.fieldErrors).join(' ') || res.errors.join(' '))
              navigate('/account/phone/done')
            }}
          >
            {S.profile.confirmChange}
          </Button>
        )
      }
    >
      <TextField id="new-mobile" label={S.profile.newPhone} type="tel" inputMode="tel" value={mobile} onChange={setMobile} disabled={sent} />
      {sent ? <TextField id="new-mobile-otp" label={S.profile.code} inputMode="numeric" value={code} onChange={(v) => setCode(v.replace(/\D/g, '').slice(0, OTP_RULES.length))} /> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </OnboardingFrame>
  )
}
