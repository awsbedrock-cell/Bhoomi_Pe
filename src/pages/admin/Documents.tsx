import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function Documents() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.documentsTitle} subtitle={S.admin.documentsSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'docs', label: S.admin.tabDocs, render: () => <EntityScreen entity="listingDocument" actor={actor} staffView canEdit editFields={['permission', 'accessControl', 'changeReason']} columns={['listingId', 'documentType', 'permission', 'accessControl', 'reviewStatus', 'availabilityLabel']} /> },
          { id: 'access', label: S.admin.tabAccess, render: () => <EntityScreen entity="documentAccessRequest" actor={actor} staffView columns={['docId', 'listingId', 'buyerId', 'status', 'requestedAt']} /> },
          { id: 'more', label: S.admin.tabMoreInfo, render: () => <EntityScreen entity="moreInfoRequest" actor={actor} staffView canCreate createFields={['listingId', 'category', 'sellerDescription', 'unlockedFields', 'internalNote']} createFixed={{ status: 'OPEN', sellerResponse: '', raisedByUserId: '', raisedAt: new Date().toISOString(), resolvedAt: '' }} columns={['listingId', 'category', 'status', 'raisedAt']} /> },
          { id: 'rules', label: S.admin.tabSharingRules, render: () => <EntityScreen entity="documentSharingRule" actor={actor} staffView canEdit statusTabs={false} editFields={['shareable', 'requiresAdminReview', 'accessDays', 'changeReason']} columns={['documentType', 'shareable', 'requiresAdminReview', 'accessDays', 'updatedBy']} /> },
          { id: 'notify', label: S.admin.tabNotifyMe, render: () => <EntityScreen entity="notifySubscription" actor={actor} staffView columns={['docId', 'listingId', 'accountId', 'status', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
