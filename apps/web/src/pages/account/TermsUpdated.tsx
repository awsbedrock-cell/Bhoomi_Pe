import { useNavigate } from 'react-router-dom'
import { TERMS_VERSION } from '@shared/data/account'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { takeReturnTo, useSession } from '@shared/store/session'
import { acceptTerms } from '@shared/store/workflows'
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
