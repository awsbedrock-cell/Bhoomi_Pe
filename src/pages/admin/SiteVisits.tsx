import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function SiteVisits() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.visitsTitle} subtitle={S.admin.visitsSubtitle} />
      <EntityScreen
        entity="siteVisit"
        actor={actor}
        staffView
        canCreate
        canEdit
        createFields={['listingId', 'leadId', 'buyerId', 'requestedSlotAt']}
        createFixed={{ source: 'SUPPORT_CREATED', status: 'REQUESTED', locationClear: false, hostAgreed: false, hostParty: '', coordinatorAvailable: false, buyerConfirmed: false, hostConfirmed: false }}
        editFields={['locationClear', 'hostAgreed', 'hostParty', 'coordinatorAvailable', 'buyerConfirmed', 'hostConfirmed']}
        columns={['listingId', 'source', 'requestedSlotAt', 'readiness', 'status', 'coordinatorUserId']}
      />
    </div>
  )
}
