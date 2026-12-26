import { S } from '@shared/strings/en'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { ButtonLink } from '../../components/ui/Button'

/** When the sign-up flag is rolled back: existing accounts still sign in, new sign-ups wait (rollback plan). */
export default function SignupPaused() {
  return (
    <OnboardingFrame backTo="/signup/phone" title={S.onboarding.pausedTitle} body={S.onboarding.pausedBody} footer={<ButtonLink to="/signup/phone" variant="secondary" className="w-full">{S.onboarding.pausedSignIn}</ButtonLink>} />
  )
}
