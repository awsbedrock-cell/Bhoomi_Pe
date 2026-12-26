import { Navigate, useNavigate } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { submitClaim } from '@shared/store/workflows'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { EntityForm } from '../../components/entity/EntityForm'

/** Record a claim: land source or buyer lead, with duplicate detection (Source Attribution FR-001…FR-003). */
export default function ClaimNew() {
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  if (!broker) return <Navigate to="/broker" replace />
  return (
    <div className="max-w-2xl">
      <PageHeader backTo="/broker/claims" backLabel={S.common.back} title={S.brokerWork.newClaimTitle} subtitle={S.brokerWork.newClaimBody} />
      <Card>
        <EntityForm
          entity="attributionClaim"
          actor={actor}
          staffView={false}
          only={['type', 'listingId', 'propertyIdentifier', 'ownerMobile', 'buyerName', 'buyerMobile', 'sourceDescription']}
          fixed={{ brokerId: broker.id, status: 'SUBMITTED', isPayoutEligible: Boolean(broker.isVerified), duplicateOfClaimId: '', adminReason: '', submittedAt: new Date().toISOString() }}
          submitWith={(data) => submitClaim(broker, data, actor)}
          submitLabel={S.common.submit}
          onDone={(r) => navigate(`/broker/claims/${r.id}/recorded`)}
          onCancel={() => navigate('/broker/claims')}
        />
      </Card>
    </div>
  )
}
