import { useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { takeReturnTo, useSession } from '@shared/store/session'
import { OnboardingFrame, ChoiceCard } from '../../components/onboarding/OnboardingFrame'

const HOME: Record<string, string> = { BUYER: '/', SELLER: '/seller', BROKER: '/broker/work' }

/** A returning person with more than one journey picks which one to continue (PD-002). */
export default function ContinueAs() {
  const { persona, signInAccount } = useSession()
  const navigate = useNavigate()
  const account = useRecord('account', persona.accountId)
  const journeys = (account?.journeys as string[] | undefined) ?? ['BUYER']
  const titles: Record<string, [string, string]> = { BUYER: [S.returning.asBuyer, S.returning.asBuyerHint], SELLER: [S.returning.asSeller, S.returning.asSellerHint], BROKER: [S.returning.asBroker, S.returning.asBrokerHint] }
  return (
    <OnboardingFrame title={S.returning.continueAsTitle} body={fill(S.returning.continueAsBody, { brand: brand.name })}>
      <div role="radiogroup" className="space-y-s3">
        {journeys.map((j) => (
          <ChoiceCard
            key={j}
            testId={`continue-${j}`}
            selected={persona.role === j}
            title={titles[j]?.[0] ?? j}
            hint={titles[j]?.[1]}
            onSelect={() => {
              if (account) signInAccount(account.id, j)
              navigate(takeReturnTo() || HOME[j] || '/dashboard')
            }}
          />
        ))}
      </div>
    </OnboardingFrame>
  )
}
