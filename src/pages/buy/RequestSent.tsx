import { useParams } from 'react-router-dom'
import { humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { useRecord } from '../../store/store'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Alert } from '../../components/ui/Alert'
import { ButtonLink } from '../../components/ui/Button'
import { refTitle } from '../../components/entity/labels'

/** A confirmation that says what happens next for each kind of request (Request Hub FR-006). */
export default function RequestSent() {
  const { id = '' } = useParams()
  const lead = useRecord('buyerLead', id)
  const type = String(lead?.actionType ?? '')
  return (
    <OnboardingFrame title={S.buy.requestSentTitle} body={lead ? `${humanize(type)} · ${refTitle('listing', String(lead.listingId))}` : undefined} footer={<><ButtonLink to="/buyer/activity" className="w-full">{S.buy.activityTitle}</ButtonLink><ButtonLink to={lead ? `/listings/${String(lead.listingId)}` : '/'} variant="ghost" className="w-full">{S.common.back}</ButtonLink></>}>
      <Alert tone="success">{S.buy.nextSteps[type as keyof typeof S.buy.nextSteps] ?? S.buy.nextSteps.CALLBACK}</Alert>
    </OnboardingFrame>
  )
}
