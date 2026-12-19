import { useSession } from '../../store/session'
import { S } from '../../strings/en'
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
          { id: 'c', label: S.admin.tabClaims, render: () => <EntityScreen entity="attributionClaim" actor={actor} staffView columns={['brokerId', 'type', 'propertyIdentifier', 'listingId', 'duplicateOfClaimId', 'status', 'submittedAt']} /> },
          { id: 'd', label: S.admin.tabDisputes, render: () => <EntityScreen entity="attributionDispute" actor={actor} staffView canCreate createFields={['listingId', 'claimIds']} createFixed={{ triggerType: 'MANUAL', status: 'OPEN', createdByAdminId: '', outcome: '', winningClaimId: '', decisionReason: '', resolvedAt: '' }} columns={['listingId', 'claimIds', 'triggerType', 'status', 'outcome', 'createdAt']} /> },
          { id: 'deals', label: S.admin.tabDeals, render: () => <EntityScreen entity="deal" actor={actor} staffView canEdit editFields={['status', 'blockerCategory', 'internalNotes']} columns={['listingId', 'brokerId', 'stage', 'status', 'commissionStatus', 'blockerCategory']} /> },
          { id: 'rules', label: S.admin.tabRules, render: () => <EntityScreen entity="commissionRule" actor={actor} staffView canCreate canEdit createFixed={{ status: 'DRAFT', createdBy: '' }} columns={['name', 'scope', 'scopeValue', 'formula', 'termsVetted', 'status']} /> },
          { id: 'pay', label: S.admin.tabPayouts, render: () => <EntityScreen entity="commissionPayout" actor={actor} staffView columns={['brokerId', 'dealId', 'ruleId', 'amountInr', 'status', 'paymentReference']} /> },
          { id: 'msg', label: S.admin.tabShareMessages, render: () => <EntityScreen entity="brokerShareEvent" actor={actor} staffView filter={(r) => r.messageStatus !== 'NONE'} columns={['brokerId', 'listingId', 'personalMessage', 'messageStatus', 'heldReason', 'createdAt']} /> },
          { id: 'route', label: S.admin.tabRouting, render: () => <LeadRouting /> },
          { id: 'rset', label: S.admin.tabRoutingSettings, render: () => <EntityScreen entity="routingSetting" actor={actor} staffView canEdit statusTabs={false} editFields={['responseHours', 'dayStartHour', 'dayEndHour', 'weightResponse', 'weightClosure', 'weightRating', 'neutralResponseHours', 'neutralClosurePercent', 'neutralRating']} columns={['responseHours', 'dayStartHour', 'dayEndHour', 'weightResponse', 'weightClosure', 'weightRating', 'neutralRating']} /> },
        ]}
      />
    </div>
  )
}
