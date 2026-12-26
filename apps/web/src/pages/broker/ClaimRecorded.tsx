import { useParams } from 'react-router-dom'
import { dateTime, fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Alert } from '../../components/ui/Alert'
import { ButtonLink } from '../../components/ui/Button'

/** The recorded time is shown and never changes (Source Attribution BR-001). */
export default function ClaimRecorded() {
  const { id = '' } = useParams()
  const claim = useRecord('attributionClaim', id)
  return (
    <OnboardingFrame title={S.brokerWork.claimRecordedTitle} footer={<><ButtonLink to={`/broker/claims/${id}`} className="w-full">{S.brokerWork.claimTitle}</ButtonLink><ButtonLink to="/broker/claims/new" variant="ghost" className="w-full">{S.brokerWork.newClaimTitle}</ButtonLink></>}>
      <Alert tone="success">{fill(S.brokerWork.claimRecordedBody, { at: dateTime(claim?.submittedAt) })}</Alert>
    </OnboardingFrame>
  )
}
