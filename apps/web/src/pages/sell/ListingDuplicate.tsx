import { S } from '@shared/strings/en'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { ButtonLink } from '../../components/ui/Button'

/** The same person cannot list the same plot twice (Land Listing Submission PD-004). */
export default function ListingDuplicate() {
  return <OnboardingFrame title={S.sell.duplicateTitle} body={S.sell.duplicateBody} footer={<ButtonLink to="/seller/listings" className="w-full">{S.sell.seeListings}</ButtonLink>} />
}
