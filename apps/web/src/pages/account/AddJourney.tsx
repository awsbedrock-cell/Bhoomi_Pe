import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { JOURNEYS } from '@shared/data/account'
import { fill, humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { addJourney } from '@shared/store/workflows'
import { OnboardingFrame, ChoiceCard } from '../../components/onboarding/OnboardingFrame'
import { Alert } from '../../components/ui/Alert'

const NEXT: Record<string, string> = { BUYER: '/', SELLER: '/sell/seller-type', BROKER: '/sell/broker-area' }

/** Lists the journeys the person does not have yet; adding one keeps everything else (PD-002). */
export default function AddJourney() {
  const { persona, actor, signInAccount } = useSession()
  const navigate = useNavigate()
  const account = useRecord('account', persona.accountId)
  const [error, setError] = useState('')
  const have = (account?.journeys as string[] | undefined) ?? []
  const missing = JOURNEYS.filter((j) => !have.includes(j))
  return (
    <OnboardingFrame backTo="/account" title={S.profile.addJourneyTitle} body={S.profile.addJourneyBody}>
      {!missing.length ? <Alert tone="info">{S.profile.addJourneyNone}</Alert> : null}
      <div role="radiogroup" className="space-y-s3">
        {missing.map((j) => (
          <ChoiceCard
            key={j}
            testId={`journey-${j}`}
            selected={false}
            title={humanize(j)}
            onSelect={() => {
              if (!account) return
              const r = addJourney(account.id, j, actor)
              if (!r.ok) return setError(r.errors.join(' '))
              signInAccount(account.id, j)
              navigate(NEXT[j])
            }}
          />
        ))}
      </div>
      {error ? <Alert tone="danger">{fill(error, {})}</Alert> : null}
    </OnboardingFrame>
  )
}
