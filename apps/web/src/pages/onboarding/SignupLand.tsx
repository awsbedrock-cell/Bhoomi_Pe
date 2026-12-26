import { useNavigate } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { updateDraft, useDraft, type SignupDraft } from '@shared/store/onboarding'
import { useSession } from '@shared/store/session'
import { setSignupIntent } from '@shared/store/workflows'
import { OnboardingFrame, ChoiceCard } from '../../components/onboarding/OnboardingFrame'

/** Sign-up step 6: whose land is it — own land, on behalf of the owner, or as a broker. Opens the seller or broker journey (BR-002). */
export default function SignupLand() {
  const draft = useDraft()
  const { persona, actor, signInAccount } = useSession()
  const navigate = useNavigate()
  const pick = (sellIntent: SignupDraft['sellIntent']) => {
    updateDraft({ intent: 'SELL', sellIntent })
    if (persona.accountId) {
      setSignupIntent(persona.accountId, 'SELL', sellIntent, actor)
      signInAccount(persona.accountId, sellIntent === 'AS_BROKER' ? 'BROKER' : 'SELLER')
    }
    navigate(sellIntent === 'AS_BROKER' ? '/sell/broker-area' : '/sell/seller-type')
  }
  return (
    <OnboardingFrame backTo="/signup/intent" title={S.onboarding.landTitle} body={S.onboarding.landBody}>
      <div role="radiogroup" className="space-y-s3">
        <ChoiceCard testId="land-own" selected={draft.sellIntent === 'OWN_LAND'} onSelect={() => pick('OWN_LAND')} title={S.onboarding.landOwn} hint={S.onboarding.landOwnHint} />
        <ChoiceCard testId="land-behalf" selected={draft.sellIntent === 'ON_BEHALF_OF_OWNER'} onSelect={() => pick('ON_BEHALF_OF_OWNER')} title={S.onboarding.landBehalf} hint={S.onboarding.landBehalfHint} />
        <ChoiceCard testId="land-broker" selected={draft.sellIntent === 'AS_BROKER'} onSelect={() => pick('AS_BROKER')} title={S.onboarding.landBroker} hint={S.onboarding.landBrokerHint} />
      </div>
    </OnboardingFrame>
  )
}
