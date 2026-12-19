import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'
import { FinancingDemand } from '../../components/operations/OpsPanels'

export default function Bookings() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.bookingsTitle} subtitle={S.admin.bookingsSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'm', label: S.admin.tabMilestones, render: () => <EntityScreen entity="transactionMilestone" actor={actor} staffView canEdit editFields={['documentGate', 'disputeGate', 'visitGate', 'blockers', 'estimatedNextContact']} columns={['listingId', 'buyerId', 'stage', 'documentGate', 'disputeGate', 'visitGate', 'paymentGate', 'blockers', 'staleLabel', 'updatedAt']} /> },
          { id: 'f', label: S.admin.tabFinancing, render: () => <EntityScreen entity="financingNeed" actor={actor} staffView canEdit columns={['leadId', 'listingId', 'needSignal', 'budget', 'ownContribution', 'status']} /> },
          { id: 'demand', label: S.admin.tabFinancingDemand, render: () => <FinancingDemand /> },
        ]}
      />
    </div>
  )
}
