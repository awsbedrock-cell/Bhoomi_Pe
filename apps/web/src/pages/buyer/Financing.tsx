import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function Financing() {
  const { persona, actor } = useSession()
  return (
    <div>
      <PageHeader title={S.buyer.financingTitle} subtitle={S.buyer.financingSubtitle} />
      <EntityScreen
        entity="financingNeed"
        actor={actor}
        staffView={false}
        filter={(r) => r.buyerId === persona.accountId}
        columns={['listingId', 'needSignal', 'budget', 'ownContribution', 'status']}
        canEdit
        editFields={['needSignal', 'budget', 'ownContribution', 'checklistHave']}
        statusTabs={false}
      />
    </div>
  )
}
