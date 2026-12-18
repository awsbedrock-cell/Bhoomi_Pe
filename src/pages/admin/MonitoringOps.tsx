import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/domain/TabbedEntityScreens'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function MonitoringOps() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.monitoringTitle} subtitle={S.admin.monitoringSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 's', label: S.admin.tabSubscriptions, render: () => <EntityScreen entity="monitoringSubscription" actor={actor} staffView canCreate canEdit createFixed={{ status: 'PENDING_SETUP', ownershipStatus: 'NOT_CHECKED', serviceable: false, limited: false, limitationNote: '', opsOwnerId: '', paidServiceOrderId: '', startDate: '', endedReason: '' }} columns={['listingId', 'ownerUserId', 'planName', 'visitFrequency', 'ownershipStatus', 'status']} /> },
          { id: 'r', label: S.admin.tabReports, render: () => <EntityScreen entity="fieldReport" actor={actor} staffView canCreate createFields={['listingId', 'subscriptionId', 'reportKind', 'reportedBy', 'visitDate', 'statusFlags', 'geoCheck', 'fieldNotes']} createFixed={{ summary: '', adminStatus: 'PENDING', reviewedBy: '', rejectReason: '', submittedAt: new Date().toISOString() }} columns={['listingId', 'reportKind', 'visitDate', 'statusFlags', 'geoCheck', 'adminStatus']} /> },
        ]}
      />
    </div>
  )
}
