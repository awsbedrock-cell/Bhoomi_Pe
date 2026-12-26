import { useNavigate } from 'react-router-dom'
import { TERMS_VERSION } from '../../data/account'
import { fill } from '../../lib/format'
import { S } from '../../strings/en'
import { useRecord } from '../../store/store'
import { takeReturnTo, useSession } from '../../store/session'
import { acceptTerms } from '../../store/workflows'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'

/** When the terms change, the person accepts the new version at their next sign-in (PD-025). */
export default function TermsUpdated() {
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const account = useRecord('account', persona.accountId)
  const current = account?.termsVersion === TERMS_VERSION
  return (
    <OnboardingFrame
      title={S.returning.termsTitle}
      body={fill(S.returning.termsBody, { version: TERMS_VERSION })}
      footer={
        current ? (
          <Alert tone="success">{S.returning.termsDone}</Alert>
        ) : (
          <Button
            className="w-full"
            disabled={!account}
            onClick={() => {
              if (!account) return
              const r = acceptTerms(account.id, actor)
              if (r.ok) navigate(takeReturnTo() || '/dashboard')
            }}
            data-testid="accept-terms"
          >
            {S.returning.termsAccept}
          </Button>
        )
      }
    />
  )
}
