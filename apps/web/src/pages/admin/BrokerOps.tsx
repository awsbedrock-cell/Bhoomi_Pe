import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'
import { LeadRouting } from '../../components/operations/OpsPanels'

export default function BrokerOps() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.brokersTitle} subtitle={S.admin.brokersSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'c', path: '/admin/brokers/claims', label: S.admin.tabClaims, render: () => <EntityScreen entity="attributionClaim" detailPath="/admin/brokers/claims/:id" actor={actor} staffView columns={['brokerId', 'type', 'propertyIdentifier', 'listingId', 'duplicateOfClaimId', 'status', 'submittedAt']} /> },
          { id: 'd', path: '/admin/brokers/disputes', label: S.admin.tabDisputes, render: () => <EntityScreen entity="attributionDispute" detailPath="/admin/brokers/disputes/:id" actor={actor} staffView canCreate createFields={['listingId', 'claimIds']} createFixed={{ triggerType: 'MANUAL', status: 'OPEN', createdByAdminId: '', outcome: '', winningClaimId: '', decisionReason: '', resolvedAt: '' }} columns={['listingId', 'claimIds', 'triggerType', 'status', 'outcome', 'createdAt']} /> },
          { id: 'deals', path: '/admin/brokers/deals', label: S.admin.tabDeals, render: () => <EntityScreen entity="deal" detailPath="/admin/brokers/deals/:id" actor={actor} staffView canEdit editFields={['status', 'blockerCategory', 'internalNotes']} columns={['listingId', 'brokerId', 'stage', 'status', 'commissionStatus', 'blockerCategory']} /> },
          { id: 'rules', path: '/admin/brokers/commission-rules', label: S.admin.tabRules, render: () => <EntityScreen entity="commissionRule" detailPath="/admin/brokers/commission-rules/:id" actor={actor} staffView canCreate canEdit createFixed={{ status: 'DRAFT', createdBy: '' }} columns={['name', 'scope', 'scopeValue', 'formula', 'termsVetted', 'status']} /> },
          { id: 'pay', path: '/admin/brokers/payouts', label: S.admin.tabPayouts, render: () => <EntityScreen entity="commissionPayout" detailPath="/admin/brokers/payouts/:id" actor={actor} staffView columns={['brokerId', 'dealId', 'ruleId', 'amountInr', 'status', 'paymentReference']} /> },
          { id: 'msg', path: '/admin/brokers/shares', label: S.admin.tabShareMessages, render: () => <EntityScreen entity="brokerShareEvent" detailPath="/admin/brokers/messages/:id" actor={actor} staffView filter={(r) => r.messageStatus !== 'NONE'} columns={['brokerId', 'listingId', 'personalMessage', 'messageStatus', 'heldReason', 'createdAt']} /> },
          { id: 'route', path: '/admin/brokers/routing', label: S.admin.tabRouting, render: () => <LeadRouting /> },
          { id: 'rset', path: '/admin/brokers/settings', label: S.admin.tabRoutingSettings, render: () => <EntityScreen entity="routingSetting" actor={actor} staffView canEdit statusTabs={false} editFields={['responseHours', 'dayStartHour', 'dayEndHour', 'weightResponse', 'weightClosure', 'weightRating', 'neutralResponseHours', 'neutralClosurePercent', 'neutralRating']} columns={['responseHours', 'dayStartHour', 'dayEndHour', 'weightResponse', 'weightClosure', 'weightRating', 'neutralRating']} /> },
        ]}
      />
    </div>
  )
}
