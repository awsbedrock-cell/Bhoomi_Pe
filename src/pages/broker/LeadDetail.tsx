import { useParams } from 'react-router-dom'
import { dateTime, fill, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { db, derived, useRecord } from '../../store/store'
import { useSession } from '../../store/session'
import { markLeadContacted, routingWhy } from '../../store/workflows'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { KeyValueList } from '../../components/ui/KeyValueList'
import { refTitle } from '../../components/entity/labels'

/** Why you got it, the time you have, and what happens after a miss (Lead Routing BR-004, PD-005). */
export default function LeadDetail() {
  const { id = '' } = useParams()
  const { persona, actor } = useSession()
  const lead = useRecord('buyerLead', id)
  const broker = db.all('broker').find((b) => b.accountId === persona.accountId)
  const listing = db.get('listing', String(lead?.listingId ?? ''))
  if (!lead || lead.routedBrokerId !== broker?.id) return <PageHeader backTo="/broker/leads" backLabel={S.common.back} title={S.common.notFound} />
  return (
    <div className="max-w-2xl space-y-s6">
      <PageHeader backTo="/broker/leads" backLabel={S.common.back} eyebrow={refTitle('listing', String(lead.listingId))} title={S.brokerWork.leadTitle} actions={<StatusBadge value={derived('buyerLead', lead).responseStatus} />} />
      {listing && broker ? <Alert tone="info">{fill(S.brokerWork.leadWhy, { why: routingWhy(listing, broker) })}</Alert> : null}
      <Card>
        <KeyValueList items={[
          { key: 'n', label: S.onboarding.nameLabel, value: String(lead.name) },
          { key: 'm', label: S.onboarding.phoneLabel, value: <a className="font-bold text-primary" href={`tel:${String(lead.mobile)}`}>{String(lead.mobile)}</a> },
          { key: 't', label: humanize('action_type'), value: humanize(String(lead.actionType)) },
          { key: 'r', label: S.broker.respondBy, value: dateTime(lead.brokerRespondBy) },
        ]} />
        {!lead.brokerRespondedAt ? (
          <>
            <p className="mt-s4 text-sm text-content-subtle">{fill(S.brokerWork.leadTime, { at: dateTime(lead.brokerRespondBy) })} {S.brokerWork.leadMiss}</p>
            <Button className="mt-s4" onClick={() => markLeadContacted(lead, actor)}>{S.broker.markContacted}</Button>
          </>
        ) : null}
      </Card>
    </div>
  )
}
