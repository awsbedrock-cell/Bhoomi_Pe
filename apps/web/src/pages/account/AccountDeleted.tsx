import { brand } from '@shared/config/brand'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { ButtonLink } from '../../components/ui/Button'

/** After deletion the number can be used to sign up again. */
export default function AccountDeleted() {
  return <OnboardingFrame title={S.profile.deletedTitle} body={fill(S.profile.deletedBody, { brand: brand.name })} footer={<ButtonLink to="/welcome" className="w-full">{S.onboarding.continue}</ButtonLink>} />
}
