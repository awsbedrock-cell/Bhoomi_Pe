import { useState } from 'react'
import { useSession } from '../../store/session'
import { useRows } from '../../store/store'
import { appealDispute, submitClaim } from '../../store/workflows'
import { APPEAL_LIMIT } from '../../data/attributionDispute'
import { fill, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { EmptyState } from '../../components/ui/EmptyState'
import { Card, CardHeader } from '../../components/ui/Card'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { Button, ButtonLink } from '../../components/ui/Button'
import { TextArea } from '../../components/ui/Field'
import { StatusBadge } from '../../components/ui/Badge'
import { EntityScreen } from '../../components/domain/EntityScreen'
import { refTitle } from '../../components/domain/labels'

/** A decided dispute on one of my claims: safe label only, and an appeal (Dispute Resolution PD-003, PD-005). */
function DisputeRow({ dispute, brokerId }: { dispute: Record<string, unknown> & { id: string }; brokerId: string }) {
  const { actor } = useSession()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const decided = ['RESOLVED', 'REJECTED'].includes(String(dispute.status))
  const left = APPEAL_LIMIT - Number(dispute.appealCount ?? 0)
  return (
    <li className="py-s3">
      <div className="flex flex-wrap items-center justify-between gap-s2 text-sm">
        <span>
          <span className="font-medium text-content">{refTitle('listing', dispute.listingId)}</span>
          {dispute.decisionCategory ? <span className="ml-s2 text-content-subtle">{fill(S.broker.disputeReason, { reason: humanize(dispute.decisionCategory) })}</span> : null}
        </span>
        <span className="flex items-center gap-s2">
          <StatusBadge value={dispute.status} />
          {decided && left > 0 ? (
            <Button size="sm" variant="secondary" onClick={() => setOpen((v) => !v)}>
              {fill(S.broker.appeal, { left })}
            </Button>
          ) : null}
        </span>
      </div>
      {open ? (
        <form
          className="mt-s3 space-y-s2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            const res = appealDispute(dispute, brokerId, reason, actor)
            if (res.ok) setOpen(false)
            setErrors(res.ok ? [] : res.errors)
          }}
        >
          <TextArea id={`appeal-${dispute.id}`} label={S.broker.appealReason} value={reason} onChange={setReason} hint={S.broker.appealHint} />
          <ErrorList title={S.common.errorsTitle} errors={errors} />
          <Button type="submit" size="sm">
            {S.broker.appealSubmit}
          </Button>
        </form>
      ) : null}
    </li>
  )
}

export default function Claims() {
  const { persona, actor } = useSession()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  const claims = useRows('attributionClaim')
  const disputes = useRows('attributionDispute')
  if (!broker) return <EmptyState title={S.broker.noProfile} action={<ButtonLink to="/broker">{S.broker.createProfile}</ButtonLink>} />
  const mine = new Set(claims.filter((c) => c.brokerId === broker.id).map((c) => c.id))
  const myDisputes = disputes.filter((d) => (d.claimIds as string[]).some((c) => mine.has(c)))
  return (
    <div>
      <PageHeader title={S.broker.claimsTitle} subtitle={S.broker.claimsSubtitle} />
      {myDisputes.length ? (
        <Card className="mb-s6">
          <CardHeader title={S.broker.disputesTitle} subtitle={S.broker.disputesHint} />
          <ul className="divide-y divide-border">
            {myDisputes.map((d) => (
              <DisputeRow key={d.id} dispute={d} brokerId={String(broker.id)} />
            ))}
          </ul>
        </Card>
      ) : null}
      <div className="mb-s4">
        <Alert tone="info">{S.broker.claimHint}</Alert>
      </div>
      <EntityScreen
        entity="attributionClaim"
        actor={actor}
        staffView={false}
        filter={(r) => r.brokerId === broker.id}
        columns={['type', 'propertyIdentifier', 'buyerName', 'listingId', 'status', 'submittedAt']}
        canCreate
        createLabel={S.broker.newClaim}
        createFields={['type', 'listingId', 'propertyIdentifier', 'ownerMobile', 'buyerName', 'buyerMobile', 'sourceDescription']}
        createFixed={{ brokerId: broker.id, status: 'SUBMITTED', isPayoutEligible: Boolean(broker.isVerified), duplicateOfClaimId: '', adminReason: '', submittedAt: new Date().toISOString() }}
        createWith={(data) => submitClaim(broker, data, actor)}
      />
    </div>
  )
}
