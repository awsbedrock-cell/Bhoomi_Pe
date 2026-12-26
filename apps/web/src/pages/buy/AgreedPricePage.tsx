import { useParams } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { RecordPrice } from '../../components/deal/AgreedPrice'
import { refTitle } from '@shared/lib/labels'

/** The listing broker or owner records the agreed price and date (Milestone PD-006). Private to the deal. */
export default function AgreedPricePage() {
  const { id = '' } = useParams()
  const m = useRecord('transactionMilestone', id)
  return (
    <div className="max-w-2xl">
      <PageHeader backTo="/seller" backLabel={S.common.back} eyebrow={m ? refTitle('listing', String(m.listingId)) : ''} title={S.buy.agreedPriceTitle} subtitle={fill(S.deal.privateNote, { brand: brand.name })} />
      <Card>{m ? <RecordPrice m={m} /> : <p>{S.common.notFound}</p>}</Card>
    </div>
  )
}
