import { useState } from 'react'
import { useSession } from '../../store/session'
import { db, useRows } from '../../store/store'
import { dateTime } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { SelectField, TextArea, TextField } from '../../components/ui/Field'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { EntityScreen } from '../../components/entity/EntityScreen'
import { refTitle } from '../../components/entity/labels'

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

/** My activity: requests, documents, payments and visits — each tab is its own route (prototype "My activity"). */
export default function Requests() {
  const { persona, actor } = useSession()
  const me = persona.accountId
  return (
    <div>
      <PageHeader title={S.buy.activityTitle} subtitle={S.buy.activityBody} />
      <TabbedEntityScreens
        tabs={[
          { id: 'leads', path: '/buyer/activity', label: S.buyer.tabLeads, render: () => <EntityScreen entity="buyerLead" detailPath="/buyer/requests/:id/sent" actor={actor} staffView={false} filter={(r) => r.buyerAccountId === me} columns={['actionType', 'listingId', 'status', 'createdAt']} statusTabs={false} /> },
          { id: 'docs', path: '/buyer/document-requests', label: S.buyer.tabDocuments, render: () => <EntityScreen entity="documentAccessRequest" detailPath="/buyer/document-requests/:id" actor={actor} staffView={false} filter={(r) => r.buyerId === me} columns={['docId', 'listingId', 'status', 'requestedAt', 'expiresAt']} statusTabs={false} /> },
          { id: 'pay', path: '/buyer/payments', label: S.buyer.tabPayments, render: () => <EntityScreen entity="paidServiceOrder" detailPath="/buyer/payments/:id" actor={actor} staffView={false} filter={(r) => r.buyerId === me} columns={['packageName', 'listingId', 'amountDisplay', 'status', 'paidAt']} statusTabs={false} header={<div className="mb-s4"><Alert tone="info">{S.buyer.payHint}</Alert></div>} /> },
          { id: 'visits', path: '/buyer/visits', label: S.buyer.tabVisits, render: () => <><VisitChange me={me} /><EntityScreen entity="siteVisit" actor={actor} staffView={false} filter={(r) => r.buyerId === me} columns={['listingId', 'requestedSlotAt', 'scheduledAt', 'status', 'readiness']} statusTabs={false} /></> },
        ]}
      />
    </div>
  )
}
