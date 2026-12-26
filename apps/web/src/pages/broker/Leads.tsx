import { useNavigate } from 'react-router-dom'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { routingSettings } from '@shared/store/workflows'
import { PageHeader } from '../../components/ui/PageHeader'
import { Alert } from '../../components/ui/Alert'
import { EntityTable } from '../../components/entity/EntityTable'
import { Card } from '../../components/ui/Card'

/** Leads in my area — only verified brokers get leads (Lead Routing PD-002, PD-005). */
export default function Leads() {
  const { persona } = useSession()
  const navigate = useNavigate()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  const leads = useRows('buyerLead').filter((l) => l.routedBrokerId === broker?.id)
  return (
    <div>
      <PageHeader title={S.brokerWork.leadsTitle} subtitle={fill(S.brokerWork.leadsBody, { hours: routingSettings().responseHours })} />
      {broker && !broker.isVerified ? <Alert tone="warning">{S.brokerWork.leadsNotVerified}</Alert> : (
        <Card>
          <EntityTable entity="buyerLead" rows={leads} columns={['name', 'actionType', 'listingId', 'status', 'brokerRespondBy']} onOpen={(r) => navigate(`/broker/leads/${r.id}`)} />
        </Card>
      )}
    </div>
  )
}
