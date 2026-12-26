import { useParams } from 'react-router-dom'
import { brand } from '../../config/brand'
import { MILESTONE_STAGES } from '../../data/transactionMilestone'
import { dateTime, fill } from '../../lib/format'
import { S } from '../../strings/en'
import { derived, useRecord } from '../../store/store'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { Stepper, type Step } from '../../components/ui/Stepper'
import { StatusBadge } from '../../components/ui/Badge'
import { refTitle } from '../../components/entity/labels'
import { BuyerPrice } from '../../components/deal/AgreedPrice'

const PATH = MILESTONE_STAGES.filter((s) => s !== 'DROPPED')

/** Deal status: stage in plain words, what happens next, and a clear "do not transfer money" warning (Milestone Tracker BR-003). Never gate checks or blockers. */
export default function BuyerDeal() {
  const { id = '' } = useParams()
  const m = useRecord('transactionMilestone', id)
  if (!m) return <PageHeader backTo="/buyer/deals" backLabel={S.common.back} title={S.common.notFound} />
  const idx = PATH.indexOf(m.stage as (typeof PATH)[number])
  const steps: Step[] = PATH.map((s, i) => ({ id: s, label: String(derived('transactionMilestone', { ...m, stage: s }).buyerStageLabel), state: m.stage === 'DROPPED' ? 'stopped' : i < idx ? 'done' : i === idx ? 'current' : 'todo' }))
  return (
    <div className="max-w-3xl space-y-s6">
      <PageHeader backTo="/buyer/deals" backLabel={S.common.back} eyebrow={S.buy.dealTitle} title={refTitle('listing', String(m.listingId))} subtitle={String(derived('transactionMilestone', m).buyerStageLabel)} actions={<StatusBadge value={m.stage} />} />
      <Alert tone="warning">{fill(S.buy.noTransfer, { brand: brand.name })}</Alert>
      <Card>
        <Stepper steps={steps} />
        <p className="mt-s6 font-bold text-content">{fill(S.buyer.nextAction, { action: String(m.nextAction ?? ''), owner: String(m.nextActionOwner ?? '') })}</p>
        {m.estimatedNextContact ? <p className="text-sm text-content-subtle">{fill(S.buyer.nextContact, { date: dateTime(m.estimatedNextContact) })}</p> : null}
      </Card>
      <BuyerPrice m={m} />
    </div>
  )
}
