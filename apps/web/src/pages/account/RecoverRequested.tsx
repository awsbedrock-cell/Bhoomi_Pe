import { useSearchParams } from 'react-router-dom'
import { display, fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Alert } from '../../components/ui/Alert'
import { ButtonLink } from '../../components/ui/Button'

/** Recovery is recorded with who did it and when. */
export default function RecoverRequested() {
  const [q] = useSearchParams()
  return (
    <OnboardingFrame title={S.profile.recoverDoneTitle} footer={<ButtonLink to="/" className="w-full">{S.tabs.buy}</ButtonLink>}>
      <Alert tone="success">{fill(S.profile.recoverDoneBody, { mobile: `•••••• ${q.get('m') ?? ''}`, at: display(new Date().toISOString()) })}</Alert>
    </OnboardingFrame>
  )
}
