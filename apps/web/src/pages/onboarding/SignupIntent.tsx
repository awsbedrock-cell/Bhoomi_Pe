import { useNavigate } from 'react-router-dom'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { updateDraft, useDraft } from '@shared/store/onboarding'
import { takeReturnTo, useSession } from '@shared/store/session'
import { setSignupIntent } from '@shared/store/workflows'
import { OnboardingFrame, ChoiceCard } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'

/** Sign-up step 5: buy or sell — skippable (PD-002). Selling goes on to "whose land is it". */
export default function SignupIntent() {
  const draft = useDraft()
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const go = (intent: 'BUY' | 'SELL' | 'SKIP') => {
    updateDraft({ intent })
    if (intent === 'SELL') return navigate('/signup/land')
    if (persona.accountId) setSignupIntent(persona.accountId, intent, '', actor)
    navigate(takeReturnTo() || '/')
  }
  return (
    <OnboardingFrame title={S.onboarding.intentTitle} body={S.onboarding.intentBody} footer={<Button variant="ghost" className="w-full" onClick={() => go('SKIP')} data-testid="intent-skip">{S.onboarding.skip}</Button>}>
      {draft.name ? <Alert tone="success">{fill(S.onboarding.accountReady, { name: draft.name })}</Alert> : null}
      <div role="radiogroup" className="space-y-s3">
        <ChoiceCard testId="intent-buy" selected={draft.intent === 'BUY'} onSelect={() => go('BUY')} title={S.onboarding.intentBuy} hint={S.onboarding.intentBuyHint} />
        <ChoiceCard testId="intent-sell" selected={draft.intent === 'SELL'} onSelect={() => go('SELL')} title={S.onboarding.intentSell} hint={S.onboarding.intentSellHint} />
      </div>
    </OnboardingFrame>
  )
}
