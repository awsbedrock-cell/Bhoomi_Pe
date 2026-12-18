import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/domain/TabbedEntityScreens'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function Complaints() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.complaintsTitle} subtitle={S.admin.complaintsSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'c', label: S.nav.adminComplaints, render: () => <EntityScreen entity="complaint" actor={actor} staffView canCreate canEdit createFields={['complaintType', 'priority', 'listingId', 'linkedVisitId', 'linkedOrderId', 'linkedClaimId', 'complainantAccountId', 'ownerId', 'description']} createFixed={{ ticketNo: '', source: 'STAFF_LOGGED', status: 'OPEN', decisionAction: '', decisionReason: '', communicationComplete: false, closureOutcome: '', closureReason: '', reportCount: 1, reopenedCount: 0 }} editFields={['priority', 'ownerId', 'communicationComplete']} columns={['ticketNo', 'complaintType', 'priority', 'listingId', 'ownerId', 'status', 'slaStatus', 'resolutionDueAt', 'createdAt']} /> },
          { id: 'kb', label: S.admin.tabKnowledge, render: () => <EntityScreen entity="knowledgeArticle" actor={actor} staffView canCreate canEdit createFields={['title', 'category', 'body', 'linkedComplaintIds']} createFixed={{ status: 'DRAFT', draftedBy: '', approvedBy: '' }} columns={['title', 'category', 'status', 'draftedBy', 'approvedBy']} /> },
        ]}
      />
    </div>
  )
}
