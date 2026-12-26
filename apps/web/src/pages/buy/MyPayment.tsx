import { useParams } from 'react-router-dom'
import { humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { derived, useRecord, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { StatusBadge } from '../../components/ui/Badge'
import { TransitionActions } from '../../components/entity/TransitionActions'
import { KeyValueList } from '../../components/ui/KeyValueList'
import { EntityTable } from '../../components/entity/EntityTable'

/** The buyer's view of a payment: pending, paid and waiting for permission, ready, being refunded, refunded (Paid Services FR-007). */
export default function MyPayment() {
  const { id = '' } = useParams()
  const { actor } = useSession()
  const order = useRecord('paidServiceOrder', id)
  const attempts = useRows('paymentTransaction').filter((t) => t.orderId === id)
  if (!order) return <PageHeader backTo="/buyer/payments" backLabel={S.common.back} title={S.common.notFound} />
  const status = String(order.status) as keyof typeof S.buy.paymentStates
  const d = derived('paidServiceOrder', order)
  return (
    <div className="max-w-2xl space-y-s6">
      <PageHeader backTo="/buyer/payments" backLabel={S.common.back} title={S.buy.paymentTitle} subtitle={String(order.packageName ?? '')} actions={<StatusBadge value={order.status} />} />
      <Alert tone={status === 'DELIVERED' || status === 'REFUNDED' ? 'success' : 'info'}>{S.buy.paymentStates[status] ?? humanize(status)}</Alert>
      <Card>
        <KeyValueList items={[{ key: 'a', label: S.sell.steps.price, value: String(d.amountDisplay ?? '') }, { key: 'l', label: S.sell.steps.location, value: String(order.listingId ?? '') }]} />
        <div className="mt-s4">
          <TransitionActions entity="paidServiceOrder" record={order} actor={actor} />
        </div>
      </Card>
      {attempts.length ? <Card><EntityTable entity="paymentTransaction" rows={attempts} columns={['status', 'initiatedAt', 'completedAt']} /></Card> : null}
    </div>
  )
}
