import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/domain/TabbedEntityScreens'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function Verification() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.verificationTitle} subtitle={S.admin.verificationSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'queue', label: S.nav.adminVerification, render: () => <EntityScreen entity="listing" actor={actor} staffView columns={['listingId', 'title', 'sellerId', 'district', 'status', 'highRisk', 'duplicateFlag', 'submittedAt']} canEdit editFields={['highRisk', 'mapX', 'mapY']} /> },
          { id: 'decisions', label: S.admin.decisions, render: () => <EntityScreen entity="verificationDecision" actor={actor} staffView columns={['listingId', 'decision', 'adminId', 'secondReviewerId', 'decidedAt']} statusTabs={false} /> },
          { id: 'ai', label: S.nav.adminAi, render: () => <EntityScreen entity="aiSuggestion" actor={actor} staffView filter={(r) => r.surface === 'LISTING_REVIEW'} columns={['listingId', 'suggestionType', 'state', 'assistLabel']} /> },
        ]}
      />
    </div>
  )
}
