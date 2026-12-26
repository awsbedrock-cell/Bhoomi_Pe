import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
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
          { id: 'leads', path: '/admin/crm', label: S.admin.tabLeads, render: () => <EntityScreen entity="buyerLead" detailPath="/admin/crm/:id" actor={actor} staffView canCreate canEdit createFixed={{ source: 'ADMIN_MANUAL', status: 'ROUTED', buyerAccountId: '' }} editFields={['intentLevel', 'routedBrokerId', 'adminNote']} columns={['name', 'mobileDisplay', 'actionType', 'listingId', 'intentLevel', 'source', 'outOfArea', 'repeatCount', 'status', 'createdAt']} /> },
          { id: 'req', path: '/admin/crm/requirements', label: S.admin.tabRequirements, render: () => <EntityScreen entity="buyerRequirement" detailPath="/admin/crm/requirements/:id" actor={actor} staffView canCreate canEdit columns={['leadId', 'preferredDistrict', 'additionalDistricts', 'budgetMin', 'budgetMax', 'landPurpose', 'timeline', 'matchedListingIds']} /> },
          { id: 'fu', path: '/admin/crm/follow-ups', label: S.admin.tabFollowUps, render: () => <EntityScreen entity="leadFollowUp" detailPath="/admin/crm/follow-ups/:id" actor={actor} staffView canCreate createFixed={{ createdBy: '' }} columns={['leadId', 'note', 'nextContactAt', 'overdue']} /> },
          { id: 'interest', path: '/admin/crm/interest', label: S.admin.tabInterest, render: () => <EntityScreen entity="interestLead" detailPath="/admin/crm/interest/:id" actor={actor} staffView columns={['locationQuery', 'mobileDisplay', 'createdAt']} /> },
          { id: 'match', path: '/admin/crm/matches', label: S.admin.tabMatches, render: () => <RequirementMatches /> },
        ]}
      />
    </div>
  )
}
