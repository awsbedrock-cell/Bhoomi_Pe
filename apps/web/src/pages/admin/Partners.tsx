import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function Partners() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.partnersTitle} subtitle={S.admin.partnersSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'p', path: '/admin/partners/all', label: S.admin.tabPartners, render: () => <EntityScreen entity="partner" detailPath="/admin/partners/:id" actor={actor} staffView canCreate canEdit createFixed={{ status: 'PENDING_REVIEW', suspendedReason: '', createdBy: '' }} columns={['legalName', 'categories', 'districts', 'status', 'agreementValidUntil']} /> },
          { id: 'r', path: '/admin/partners', label: S.admin.tabReferrals, render: () => <EntityScreen entity="partnerReferral" detailPath="/admin/partners/referrals/:id" actor={actor} staffView canCreate createFields={['referralType', 'source', 'customerUserId', 'listingId', 'reason']} createFixed={{ referralNo: '', partnerId: '', status: 'NEED_OPEN', consentGiven: false, handoffChannel: '', closureOutcome: '', closureNote: '' }} columns={['referralNo', 'referralType', 'customerUserId', 'partnerId', 'consentGiven', 'status']} /> },
          { id: 'inc', path: '/admin/partners/incidents', label: S.admin.tabIncidents, render: () => <EntityScreen entity="partnerIncident" detailPath="/admin/partners/incidents/:id" actor={actor} staffView canCreate createFields={['partnerId', 'referralId', 'kind', 'description']} createFixed={{ status: 'OPEN' }} columns={['partnerId', 'referralId', 'kind', 'status', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
