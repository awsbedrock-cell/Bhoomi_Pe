import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { accountSpec, OTP_RULES } from '@shared/data/account'
import { validateField } from '@shared/lib/validation'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { sendOtp, verifyOtp } from '@shared/store/onboarding'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'

/** The employee proves their personal phone once, so their own customer records are blocked from their queue (PD-011). */
export default function StaffPersonalNumber() {
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const [mobile, setMobile] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const clean = mobile.replace(/\D/g, '').slice(-10)
  return (
    <OnboardingFrame
      title={S.staff.personalTitle}
      body={fill(S.staff.personalBody, { brand: brand.name })}
      footer={
        <Button
          className="w-full"
          onClick={() => {
            if (!sent) {
              const v = validateField('mobile', clean, accountSpec.mobile)
              if (v) return setError(v)
              const r = sendOtp(clean)
              setSent(r.ok)
              return setError(r.ok ? '' : S.onboarding.otpSmsLimit)
            }
            const r = verifyOtp(clean, code)
            if (!r.ok) return setError(r.reason === 'WRONG' ? fill(S.onboarding.otpWrong, { left: r.triesLeft }) : S.onboarding.otpFormat)
            if (persona.employeeId) db.update('employee', persona.employeeId, { personalMobile: clean, linkedAccountId: r.accountId }, actor)
            navigate('/staff')
          }}
        >
          {sent ? S.onboarding.otpVerify : S.profile.sendCode}
        </Button>
      }
    >
      <TextField id="staff-personal" label={S.staff.personalPhone} type="tel" inputMode="tel" value={mobile} onChange={setMobile} disabled={sent} />
      {sent ? <TextField id="staff-personal-otp" label={S.onboarding.otpLabel} inputMode="numeric" value={code} onChange={(v) => setCode(v.replace(/\D/g, '').slice(0, OTP_RULES.length))} /> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </OnboardingFrame>
  )
}
