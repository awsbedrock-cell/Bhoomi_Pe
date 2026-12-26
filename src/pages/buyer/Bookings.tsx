import { Link } from 'react-router-dom'
import { useSession } from '../../store/session'
import { derived, useRows } from '../../store/store'
import { MILESTONE_STAGES } from '../../data/transactionMilestone'
import { brand } from '../../config/brand'
import { dateTime, fill, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Stepper, type Step } from '../../components/ui/Stepper'
import { StatusBadge } from '../../components/ui/Badge'
import { KeyValueList } from '../../components/ui/KeyValueList'
import { refTitle } from '../../components/entity/labels'
import { BuyerPrice } from '../../components/deal/AgreedPrice'

const PATH = MILESTONE_STAGES.filter((s) => s !== 'DROPPED')
const GATES = ['documentGate', 'disputeGate', 'visitGate', 'paymentGate'] as const

export default function Bookings() {
  const { persona } = useSession()
  const rows = useRows('transactionMilestone').filter((m) => m.buyerId === persona.accountId)
  return (
    <div>
      <PageHeader title={S.buy.dealsTitle} subtitle={fill(S.buyer.bookingsSubtitle, { brand: brand.name })} />
      {rows.length === 0 ? <EmptyState title={S.buyer.bookingsEmpty} /> : null}
      <div className="space-y-s6">
        {rows.map((m) => {
          const idx = PATH.indexOf(m.stage as (typeof PATH)[number])
          const dropped = m.stage === 'DROPPED'
          const steps: Step[] = PATH.map((s, i) => ({ id: s, label: String(derived('transactionMilestone', { ...m, stage: s }).buyerStageLabel), state: dropped ? 'stopped' : i < idx ? 'done' : i === idx ? 'current' : 'todo' }))
          return (
            <Card key={m.id}>
              <CardHeader title={<Link to={`/buyer/deals/${m.id}`} className="hover:underline">{refTitle('listing', m.listingId)}</Link>} subtitle={String(derived('transactionMilestone', m).buyerStageLabel)} action={<StatusBadge value={m.stage} />} />
              <Stepper steps={steps} />
              <div className="mt-s6 grid gap-s6 md:grid-cols-2">
                <div className="space-y-s2 text-sm">
                  <p className="font-medium text-content">{fill(S.buyer.nextAction, { action: m.nextAction, owner: m.nextActionOwner })}</p>
                  {(m.blockers as string[] | undefined)?.length ? <p className="text-warning">{fill(S.buyer.blockedBy, { list: (m.blockers as string[]).map((b) => humanize(b)).join(', ') })}</p> : null}
                  {m.estimatedNextContact ? <p className="text-content-subtle">{fill(S.buyer.nextContact, { date: dateTime(m.estimatedNextContact) })}</p> : null}
                </div>
                <div>
                  <p className="mb-s2 text-xs font-semibold uppercase tracking-wide text-content-subtle">{S.buyer.gates}</p>
                  <KeyValueList items={GATES.map((g) => ({ key: g, label: S.buyer.gateLabels[g], value: <StatusBadge value={m[g]} /> }))} />
                </div>
              </div>
              <BuyerPrice m={m} />
            </Card>
          )
        })}
      </div>
    </div>
  )
}
