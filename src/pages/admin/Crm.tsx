import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'
import { RequirementMatches } from '../../components/operations/OpsPanels'

export default function Crm() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.crmTitle} subtitle={S.admin.crmSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'leads', label: S.admin.tabLeads, render: () => <EntityScreen entity="buyerLead" actor={actor} staffView canCreate canEdit createFixed={{ source: 'ADMIN_MANUAL', status: 'ROUTED', buyerAccountId: '' }} editFields={['intentLevel', 'routedBrokerId', 'adminNote']} columns={['name', 'mobileDisplay', 'actionType', 'listingId', 'intentLevel', 'source', 'outOfArea', 'repeatCount', 'status', 'createdAt']} /> },
          { id: 'req', label: S.admin.tabRequirements, render: () => <EntityScreen entity="buyerRequirement" actor={actor} staffView canCreate canEdit columns={['leadId', 'preferredDistrict', 'additionalDistricts', 'budgetMin', 'budgetMax', 'landPurpose', 'timeline', 'matchedListingIds']} /> },
          { id: 'fu', label: S.admin.tabFollowUps, render: () => <EntityScreen entity="leadFollowUp" actor={actor} staffView canCreate createFixed={{ createdBy: '' }} columns={['leadId', 'note', 'nextContactAt', 'overdue']} /> },
          { id: 'interest', label: S.admin.tabInterest, render: () => <EntityScreen entity="interestLead" actor={actor} staffView columns={['locationQuery', 'mobileDisplay', 'createdAt']} /> },
          { id: 'match', label: S.admin.tabMatches, render: () => <RequirementMatches /> },
        ]}
      />
    </div>
  )
}
