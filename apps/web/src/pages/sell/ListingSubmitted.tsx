import { useParams } from 'react-router-dom'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord, useRows } from '@shared/store/store'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Alert } from '../../components/ui/Alert'
import { ButtonLink } from '../../components/ui/Button'

/** A listing ID is issued only when the minimum data is there; it stays hidden until review approves (BR-001, BR-002). */
export default function ListingSubmitted() {
  const { id = '' } = useParams()
  const listing = useRecord('listing', id)
  const seller = useRows('seller').find((s) => s.id === listing?.sellerId)
  return (
    <OnboardingFrame title={S.sell.submittedTitle} footer={<><ButtonLink to={`/seller/listings/${id}`} className="w-full">{S.sell.viewListing}</ButtonLink><ButtonLink to="/seller/listings" variant="ghost" className="w-full">{S.sell.seeListings}</ButtonLink></>}>
      <Alert tone="success">{fill(S.sell.submittedBody, { id: String(listing?.listingId || id) })}</Alert>
      {seller && seller.kycStatus !== 'KYC_APPROVED' ? <Alert tone="info">{S.sell.submittedHeld}</Alert> : null}
    </OnboardingFrame>
  )
}
