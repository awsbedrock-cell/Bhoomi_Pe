import { useSession } from '../../store/session'
import { useRows } from '../../store/store'
import { submitClaim } from '../../store/workflows'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function Claims() {
  const { persona, actor } = useSession()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  if (!broker) return <EmptyState title={S.broker.noProfile} action={<ButtonLink to="/broker">{S.broker.createProfile}</ButtonLink>} />
  return (
    <div>
      <PageHeader title={S.broker.claimsTitle} subtitle={S.broker.claimsSubtitle} />
      <EntityScreen
        entity="attributionClaim"
        actor={actor}
        staffView={false}
        filter={(r) => r.brokerId === broker.id}
        columns={['type', 'propertyIdentifier', 'buyerName', 'listingId', 'status', 'submittedAt']}
        canCreate
        createLabel={S.broker.newClaim}
        createFields={['type', 'listingId', 'propertyIdentifier', 'ownerMobile', 'buyerName', 'buyerMobile', 'sourceDescription']}
        createFixed={{ brokerId: broker.id, status: 'SUBMITTED', isPayoutEligible: Boolean(broker.isVerified), duplicateOfClaimId: '', adminReason: '', submittedAt: new Date().toISOString() }}
        createWith={(data) => submitClaim(broker, data, actor)}
      />
    </div>
  )
}
