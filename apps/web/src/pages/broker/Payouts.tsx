import { useSession } from '@shared/store/session'
import { useRows } from '@shared/store/store'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function Payouts() {
  const { persona, actor } = useSession()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  return (
    <div>
      <PageHeader title={S.broker.payoutsTitle} subtitle={S.broker.payoutsSubtitle} />
      <EntityScreen entity="commissionPayout" actor={actor} staffView={false} filter={(r) => Boolean(broker) && r.brokerId === broker?.id} columns={['dealId', 'status', 'amountInr', 'claimValid', 'brokerVerified']} />
    </div>
  )
}
