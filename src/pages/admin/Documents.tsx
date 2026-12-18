import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/domain/TabbedEntityScreens'
import { EntityScreen } from '../../components/domain/EntityScreen'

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
        ]}
      />
    </div>
  )
}
