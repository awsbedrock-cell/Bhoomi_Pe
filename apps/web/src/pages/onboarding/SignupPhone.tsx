import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { accountSpec } from '@shared/data/account'
import { validateField } from '@shared/lib/validation'
import { S } from '@shared/strings/en'
import { db } from '@shared/store/store'
import { sendOtp, updateDraft, useDraft } from '@shared/store/onboarding'
import { liveMode, requestOtp } from '@shared/platform/live'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'

/** Sign-up step 2: phone number, +91 only. One number can have only one account (BR-002). */
export default function SignupPhone() {
  const draft = useDraft()
  const navigate = useNavigate()
  const [mobile, setMobile] = useState(draft.mobile)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const signupsOpen = Boolean(db.all('appSetting')[0]?.signupsOpen ?? true)
  const submit = () => {
    const clean = mobile.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')
    const err = validateField('mobile', clean, accountSpec.mobile)
    if (err) return setError(err)
    const known = db.all('account').some((a) => a.mobile === clean && a.status !== 'DELETED')
    if (!known && !signupsOpen) return navigate('/signup/paused')
    updateDraft({ mobile: clean })
    const sent = sendOtp(clean, 'SMS')
    if (!sent.ok) return navigate('/signup/otp?limit=1')
    if (!liveMode) return navigate('/signup/otp')
    // Live mode: the platform sends the real SMS; the local counter above still enforces the hourly limit.
    setBusy(true)
    requestOtp(clean)
      .then(() => navigate('/signup/otp'))
      .catch((x: unknown) => setError(x instanceof Error ? x.message : String(x)))
      .finally(() => setBusy(false))
  }
  return (
    <OnboardingFrame
      step={2}
      total={4}
      backTo="/signup/language"
      title={S.onboarding.phoneTitle}
      body={S.onboarding.phoneBody}
      footer={
        <>
          <Button className="w-full" onClick={submit} disabled={busy} data-testid="send-code">
            {S.onboarding.sendCode}
          </Button>
          <Link to="/" className="block text-center text-sm font-bold text-primary underline">
            {S.onboarding.justPeeking}
          </Link>
          <Link to="/staff/sign-in" className="block text-center text-xs text-content-subtle underline">
            {S.onboarding.staffLink}
          </Link>
        </>
      }
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <TextField id="signup-mobile" label={S.onboarding.phoneLabel} hint={S.onboarding.phoneHint} type="tel" inputMode="tel" placeholder="98765 43210" value={mobile} onChange={setMobile} required error={error || undefined} />
      </form>
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </OnboardingFrame>
  )
}
