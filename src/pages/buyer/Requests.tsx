import { useState } from 'react'
import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function Requests() {
  const { persona, actor } = useSession()
  const [tab, setTab] = useState('leads')
  const me = persona.accountId
  return (
    <div>
      <PageHeader title={S.buyer.requestsTitle} subtitle={S.buyer.requestsSubtitle} />
      <Tabs items={[{ id: 'leads', label: S.buyer.tabLeads }, { id: 'docs', label: S.buyer.tabDocuments }, { id: 'visits', label: S.buyer.tabVisits }]} active={tab} onChange={setTab} />
      {tab === 'leads' ? <EntityScreen entity="buyerLead" actor={actor} staffView={false} filter={(r) => r.buyerAccountId === me} columns={['actionType', 'listingId', 'status', 'createdAt']} statusTabs={false} /> : null}
      {tab === 'docs' ? <EntityScreen entity="documentAccessRequest" actor={actor} staffView={false} filter={(r) => r.buyerId === me} columns={['docId', 'listingId', 'status', 'requestedAt', 'expiresAt']} statusTabs={false} /> : null}
      {tab === 'visits' ? <EntityScreen entity="siteVisit" actor={actor} staffView={false} filter={(r) => r.buyerId === me} columns={['listingId', 'requestedSlotAt', 'status', 'readiness']} statusTabs={false} /> : null}
    </div>
  )
}
