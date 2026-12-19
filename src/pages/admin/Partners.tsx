import { useSession } from '../../store/session'
import { S } from '../../strings/en'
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
          { id: 'p', label: S.admin.tabPartners, render: () => <EntityScreen entity="partner" actor={actor} staffView canCreate canEdit createFixed={{ status: 'PENDING_REVIEW', suspendedReason: '', createdBy: '' }} columns={['legalName', 'categories', 'districts', 'status', 'agreementValidUntil']} /> },
          { id: 'r', label: S.admin.tabReferrals, render: () => <EntityScreen entity="partnerReferral" actor={actor} staffView canCreate createFields={['referralType', 'source', 'customerUserId', 'listingId', 'reason']} createFixed={{ referralNo: '', partnerId: '', status: 'NEED_OPEN', consentGiven: false, handoffChannel: '', closureOutcome: '', closureNote: '' }} columns={['referralNo', 'referralType', 'customerUserId', 'partnerId', 'consentGiven', 'status']} /> },
          { id: 'inc', label: S.admin.tabIncidents, render: () => <EntityScreen entity="partnerIncident" actor={actor} staffView canCreate createFields={['partnerId', 'referralId', 'kind', 'description']} createFixed={{ status: 'OPEN' }} columns={['partnerId', 'referralId', 'kind', 'status', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
