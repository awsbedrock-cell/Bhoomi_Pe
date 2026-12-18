import { useState } from 'react'
import { useSession } from '../../store/session'
import { db, useRows } from '../../store/store'
import { dateTime } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { SelectField, TextArea, TextField } from '../../components/ui/Field'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { EntityScreen } from '../../components/domain/EntityScreen'
import { refTitle } from '../../components/domain/labels'

/** Buyer asks to reschedule or cancel a visit in the app; Support follows up by call (Site Visit FR-007). */
function VisitChange({ me }: { me: string }) {
  const { actor } = useSession()
  const visits = useRows('siteVisit').filter((v) => v.buyerId === me && ['REQUESTED', 'PENDING_READINESS', 'SCHEDULED'].includes(String(v.status)))
  const [visitId, setVisitId] = useState('')
  const [kind, setKind] = useState('RESCHEDULE')
  const [slot, setSlot] = useState('')
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [done, setDone] = useState(false)
  if (!visits.length) return null
  return (
    <Card className="mb-s6">
      <CardHeader title={S.buyer.changeVisitTitle} subtitle={S.buyer.changeVisitBody} />
      {done ? <Alert tone="success">{S.buyer.changeVisitDone}</Alert> : null}
      <form
        className="grid gap-s4 md:grid-cols-2"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const res = db.create('siteVisitChangeRequest', { visitId, buyerId: me, kind, preferredSlot: slot ? new Date(slot).toISOString() : '', reason, status: 'OPEN' }, actor)
          if (res.ok) {
            db.notify({ recipientRole: 'SUPPORT', title: S.buyer.changeVisitTitle, body: reason, link: '/admin/site-visits' })
            setDone(true)
            setErrors([])
          } else setErrors([...res.errors, ...Object.values(res.fieldErrors)])
        }}
      >
        <SelectField id="chg-visit" label={S.buyer.tabVisits} value={visitId} onChange={setVisitId} options={visits.map((v) => v.id)} labels={Object.fromEntries(visits.map((v) => [v.id, `${refTitle('listing', v.listingId)} · ${dateTime(v.scheduledAt || v.requestedSlotAt)}`]))} required />
        <SelectField id="chg-kind" label={S.common.actions} value={kind} onChange={setKind} options={['RESCHEDULE', 'CANCEL']} allowEmpty={false} />
        {kind === 'RESCHEDULE' ? <TextField id="chg-slot" label={S.buyer.preferredSlot} type="datetime-local" value={slot} onChange={setSlot} /> : null}
        <div className="md:col-span-2">
          <TextArea id="chg-reason" label={S.buyer.reason} value={reason} onChange={setReason} required />
        </div>
        <div className="md:col-span-2">
          <ErrorList title={S.common.errorsTitle} errors={errors} />
        </div>
        <div>
          <Button type="submit">{S.common.submit}</Button>
        </div>
      </form>
    </Card>
  )
}

export default function Requests() {
  const { persona, actor } = useSession()
  const [tab, setTab] = useState('leads')
  const me = persona.accountId
  return (
    <div>
      <PageHeader title={S.buyer.requestsTitle} subtitle={S.buyer.requestsSubtitle} />
      <Tabs items={[{ id: 'leads', label: S.buyer.tabLeads }, { id: 'docs', label: S.buyer.tabDocuments }, { id: 'pay', label: S.buyer.tabPayments }, { id: 'visits', label: S.buyer.tabVisits }]} active={tab} onChange={setTab} />
      {tab === 'leads' ? <EntityScreen entity="buyerLead" actor={actor} staffView={false} filter={(r) => r.buyerAccountId === me} columns={['actionType', 'listingId', 'status', 'createdAt']} statusTabs={false} /> : null}
      {tab === 'docs' ? <EntityScreen entity="documentAccessRequest" actor={actor} staffView={false} filter={(r) => r.buyerId === me} columns={['docId', 'listingId', 'status', 'requestedAt', 'expiresAt']} statusTabs={false} /> : null}
      {tab === 'pay' ? (
        <EntityScreen
          entity="paidServiceOrder"
          actor={actor}
          staffView={false}
          filter={(r) => r.buyerId === me}
          columns={['packageName', 'listingId', 'amountDisplay', 'status', 'paidAt']}
          statusTabs={false}
          header={
            <div className="mb-s4">
              <Alert tone="info">{S.buyer.payHint}</Alert>
            </div>
          }
        />
      ) : null}
      {tab === 'visits' ? (
        <>
          <VisitChange me={me} />
          <EntityScreen entity="siteVisit" actor={actor} staffView={false} filter={(r) => r.buyerId === me} columns={['listingId', 'requestedSlotAt', 'scheduledAt', 'status', 'readiness']} statusTabs={false} />
        </>
      ) : null}
    </div>
  )
}
