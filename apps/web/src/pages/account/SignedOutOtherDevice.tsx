import { brand } from '@shared/config/brand'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { ButtonLink } from '../../components/ui/Button'

/** One phone at a time: this phone was signed out because the account was opened on another one (PD-028). */
export default function SignedOutOtherDevice() {
  return <OnboardingFrame title={S.returning.otherDeviceTitle} body={fill(S.returning.otherDeviceBody, { brand: brand.name })} footer={<ButtonLink to="/signup/phone" className="w-full">{S.auth.signIn}</ButtonLink>} />
}
