import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function MonitoringOps() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.monitoringTitle} subtitle={S.admin.monitoringSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 's', path: '/admin/monitoring', label: S.admin.tabSubscriptions, render: () => <EntityScreen entity="monitoringSubscription" detailPath="/admin/monitoring/plans/:id" actor={actor} staffView canCreate canEdit createFixed={{ status: 'PENDING_SETUP', ownershipStatus: 'NOT_CHECKED', serviceable: false, limited: false, limitationNote: '', opsOwnerId: '', paidServiceOrderId: '', startDate: '', endedReason: '' }} columns={['listingId', 'ownerUserId', 'planName', 'visitFrequency', 'ownershipStatus', 'status']} /> },
          { id: 'r', path: '/admin/monitoring/reports', label: S.admin.tabReports, render: () => <EntityScreen entity="fieldReport" detailPath="/admin/monitoring/reports/:id" actor={actor} staffView canCreate createFields={['listingId', 'subscriptionId', 'reportKind', 'reportedBy', 'visitDate', 'statusFlags', 'geoCheck', 'fieldNotes']} createFixed={{ summary: '', adminStatus: 'PENDING', reviewedBy: '', rejectReason: '', submittedAt: new Date().toISOString() }} columns={['listingId', 'reportKind', 'visitDate', 'statusFlags', 'geoCheck', 'adminStatus']} /> },
          { id: 't', path: '/admin/monitoring/tasks', label: S.admin.tabFieldTasks, render: () => <EntityScreen entity="monitoringFieldTask" detailPath="/admin/monitoring/tasks/:id" actor={actor} staffView canCreate canEdit createFields={['subscriptionId', 'listingId', 'kind', 'dueDate', 'assignedTo']} createFixed={{ status: 'SCHEDULED', requestedByOwner: false }} editFields={['assignedTo', 'dueDate']} columns={['listingId', 'kind', 'dueDate', 'assignedTo', 'status', 'timeliness', 'requestedByOwner']} /> },
          { id: 'alerts', path: '/admin/monitoring/alerts', label: S.ops.monitoringAlertsTab, render: () => <EntityScreen entity="encroachmentAlert" detailPath="/admin/monitoring/alerts/:id" actor={actor} staffView columns={['listingId', 'urgent', 'reviewStatus', 'createdAt']} /> },
          { id: 'areas', path: '/admin/monitoring/areas', label: S.ops.monitoringSettingsTab, render: () => <EntityScreen entity="monitoringServiceArea" detailPath="/admin/monitoring/areas/:id" actor={actor} staffView canCreate canEdit columns={['districtId', 'talukaId', 'serviceable', 'effectiveFrom']} /> },
        ]}
      />
    </div>
  )
}
