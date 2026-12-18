import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/domain/TabbedEntityScreens'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function Crm() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.crmTitle} subtitle={S.admin.crmSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'leads', label: S.admin.tabLeads, render: () => <EntityScreen entity="buyerLead" actor={actor} staffView canCreate canEdit createFixed={{ source: 'ADMIN_MANUAL', status: 'ROUTED', buyerAccountId: '' }} editFields={['intentLevel', 'routedBrokerId', 'adminNote']} columns={['name', 'mobileDisplay', 'actionType', 'listingId', 'intentLevel', 'source', 'status', 'createdAt']} /> },
          { id: 'req', label: S.admin.tabRequirements, render: () => <EntityScreen entity="buyerRequirement" actor={actor} staffView canCreate canEdit columns={['leadId', 'preferredDistrict', 'budgetMin', 'budgetMax', 'landPurpose', 'timeline', 'matchedListingIds']} /> },
          { id: 'fu', label: S.admin.tabFollowUps, render: () => <EntityScreen entity="leadFollowUp" actor={actor} staffView canCreate createFixed={{ createdBy: '' }} columns={['leadId', 'note', 'nextContactAt']} /> },
          { id: 'interest', label: S.admin.tabInterest, render: () => <EntityScreen entity="interestLead" actor={actor} staffView columns={['locationQuery', 'mobileDisplay', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
