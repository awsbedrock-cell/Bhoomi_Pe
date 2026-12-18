import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function Complaints() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.complaintsTitle} subtitle={S.admin.complaintsSubtitle} />
      <EntityScreen
        entity="complaint"
        actor={actor}
        staffView
        canCreate
        canEdit
        createFields={['complaintType', 'priority', 'listingId', 'complainantAccountId', 'ownerId', 'description']}
        createFixed={{ ticketNo: '', source: 'STAFF_LOGGED', status: 'OPEN', decisionAction: '', decisionReason: '', communicationComplete: false, closureOutcome: '', closureReason: '', reportCount: 1, reopenedCount: 0 }}
        editFields={['priority', 'ownerId', 'communicationComplete']}
        columns={['ticketNo', 'complaintType', 'priority', 'listingId', 'ownerId', 'status', 'createdAt']}
      />
    </div>
  )
}
