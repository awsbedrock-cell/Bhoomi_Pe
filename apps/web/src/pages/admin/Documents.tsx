import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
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
          { id: 'docs', path: '/admin/documents', label: S.admin.tabDocs, render: () => <EntityScreen entity="listingDocument" detailPath="/admin/documents/:id" actor={actor} staffView canEdit editFields={['permission', 'accessControl', 'changeReason']} columns={['listingId', 'documentType', 'permission', 'accessControl', 'reviewStatus', 'availabilityLabel']} /> },
          { id: 'access', path: '/admin/document-requests', label: S.admin.tabAccess, render: () => <EntityScreen entity="documentAccessRequest" detailPath="/admin/document-requests/:id" actor={actor} staffView columns={['docId', 'listingId', 'buyerId', 'status', 'requestedAt']} /> },
          { id: 'more', path: '/admin/documents/more-info', label: S.admin.tabMoreInfo, render: () => <EntityScreen entity="moreInfoRequest" detailPath="/admin/documents/more-info/:id" actor={actor} staffView canCreate createFields={['listingId', 'category', 'sellerDescription', 'unlockedFields', 'internalNote']} createFixed={{ status: 'OPEN', sellerResponse: '', raisedByUserId: '', raisedAt: new Date().toISOString(), resolvedAt: '' }} columns={['listingId', 'category', 'status', 'raisedAt']} /> },
          { id: 'rules', path: '/admin/sharing-rules', label: S.admin.tabSharingRules, render: () => <EntityScreen entity="documentSharingRule" detailPath="/admin/sharing-rules/:id" actor={actor} staffView canEdit statusTabs={false} editFields={['shareable', 'requiresAdminReview', 'accessDays', 'changeReason']} columns={['documentType', 'shareable', 'requiresAdminReview', 'accessDays', 'updatedBy']} /> },
          { id: 'notify', path: '/admin/documents/notify', label: S.admin.tabNotifyMe, render: () => <EntityScreen entity="notifySubscription" detailPath="/admin/documents/notify/:id" actor={actor} staffView columns={['docId', 'listingId', 'accountId', 'status', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
