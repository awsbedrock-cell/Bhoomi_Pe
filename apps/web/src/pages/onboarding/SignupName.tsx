import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { accountSpec, TERMS_VERSION } from '@shared/data/account'
import { validateField } from '@shared/lib/validation'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { updateDraft, useDraft } from '@shared/store/onboarding'
import { useSession } from '@shared/store/session'
import { createAccountFromSignup } from '@shared/store/workflows'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { CheckboxField, TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'

/** Sign-up step 4: name and terms, asked only when the number has no account. The account is created here (BR-001). */
export default function SignupName() {
  const draft = useDraft()
  const session = useSession()
  const navigate = useNavigate()
  const [name, setName] = useState(draft.name)
  const [terms, setTerms] = useState(draft.termsAccepted)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = () => {
    const err = validateField('name', name, accountSpec.name)
    if (err) return setError(err)
    if (!terms) return setError(S.onboarding.termsRequired)
    setBusy(true)
    const res = createAccountFromSignup({ name: name.trim(), mobile: draft.mobile, language: draft.language, inviteId: draft.inviteId }, session.actor)
    setBusy(false)
    if (!res.ok) return setError([...res.errors, ...Object.values(res.fieldErrors)].join(' '))
    updateDraft({ name: name.trim(), termsAccepted: true })
    session.signInAccount(res.record.id, 'BUYER')
    navigate('/signup/intent')
  }
  return (
    <OnboardingFrame
      step={4}
      total={4}
      backTo="/signup/otp"
      title={S.onboarding.nameTitle}
      body={S.onboarding.nameBody}
      footer={
        <Button className="w-full" onClick={submit} disabled={busy} data-testid="create-account">
          {busy ? S.common.saving : S.onboarding.createAccount}
        </Button>
      }
    >
      <TextField id="signup-name" label={S.onboarding.nameLabel} value={name} onChange={setName} required />
      <CheckboxField id="signup-terms" label={fill(S.onboarding.termsLabel, { version: TERMS_VERSION })} checked={terms} onChange={setTerms} />
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </OnboardingFrame>
  )
}
