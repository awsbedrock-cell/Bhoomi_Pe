import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function SiteVisits() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.visitsTitle} subtitle={S.admin.visitsSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'v', path: '/admin/site-visits', label: S.nav.adminSiteVisits, render: () => <EntityScreen entity="siteVisit" detailPath="/admin/site-visits/:id" actor={actor} staffView canCreate canEdit createFields={['listingId', 'leadId', 'buyerId', 'requestedSlotAt']} createFixed={{ source: 'SUPPORT_CREATED', status: 'REQUESTED', locationClear: false, hostAgreed: false, hostParty: '', coordinatorAvailable: false, buyerConfirmed: false, hostConfirmed: false }} editFields={['locationClear', 'hostAgreed', 'hostParty', 'coordinatorAvailable', 'buyerConfirmed', 'hostConfirmed']} columns={['listingId', 'source', 'requestedSlotAt', 'readiness', 'status', 'coordinatorUserId', 'mismatchFlag', 'complaintFlag']} /> },
          { id: 'chg', path: '/admin/site-visits/changes', label: S.admin.tabVisitChanges, render: () => <EntityScreen entity="siteVisitChangeRequest" detailPath="/admin/site-visits/changes/:id" actor={actor} staffView columns={['visitId', 'buyerId', 'kind', 'preferredSlot', 'reason', 'status', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
