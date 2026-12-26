import { useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { S } from '@shared/strings/en'
import { updateDraft, useDraft } from '@shared/store/onboarding'
import { OnboardingFrame, ChoiceCard } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'

/** Sign-up step 1: preferred language (English, Hindi, Odia) — every later screen uses it (PD-018, PD-024). */
export default function SignupLanguage() {
  const draft = useDraft()
  const navigate = useNavigate()
  return (
    <OnboardingFrame step={1} total={4} title={S.onboarding.languageTitle} body={S.onboarding.languageBody} footer={<Button className="w-full" onClick={() => navigate('/signup/phone')} data-testid="lang-continue">{S.onboarding.continue}</Button>}>
      <div role="radiogroup" aria-label={S.profile.language} className="space-y-s3">
        {brand.languages.map((l, i) => (
          <ChoiceCard key={l.code} testId={`lang-${l.code}`} selected={draft.language === l.code} onSelect={() => updateDraft({ language: l.code })} title={l.label} hint={l.code === 'EN' ? undefined : l.english} badge={i === 0 ? <Badge tone="info">{S.onboarding.languageDefault}</Badge> : undefined} />
        ))}
      </div>
    </OnboardingFrame>
  )
}
