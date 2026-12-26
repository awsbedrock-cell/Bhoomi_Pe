import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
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
          { id: 'm', path: '/admin/deals', label: S.admin.tabMilestones, render: () => <EntityScreen entity="transactionMilestone" detailPath="/admin/deals/:id" actor={actor} staffView canEdit editFields={['documentGate', 'disputeGate', 'visitGate', 'blockers', 'estimatedNextContact']} columns={['listingId', 'buyerId', 'stage', 'documentGate', 'disputeGate', 'visitGate', 'paymentGate', 'blockers', 'staleLabel', 'updatedAt']} /> },
          { id: 'f', path: '/admin/financing', label: S.admin.tabFinancing, render: () => <EntityScreen entity="financingNeed" detailPath="/admin/financing/:id" actor={actor} staffView canEdit columns={['leadId', 'listingId', 'needSignal', 'budget', 'ownContribution', 'status']} /> },
          { id: 'demand', path: '/admin/financing/report', label: S.admin.tabFinancingDemand, render: () => <FinancingDemand /> },
        ]}
      />
    </div>
  )
}
