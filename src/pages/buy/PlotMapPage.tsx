import { Navigate, useParams } from 'react-router-dom'
import { S } from '../../strings/en'
import { useRecord } from '../../store/store'
import { PageHeader } from '../../components/ui/PageHeader'
import { PlotMap } from '../../components/listing/PlotMap'
import { refTitle } from '../../components/entity/labels'

/** Plot map: verified boundary solid (admin-approved geometry only), approximate dashed, pin when none (Plot Map View BR-001). */
export default function PlotMapPage() {
  const { id = '' } = useParams()
  const listing = useRecord('listing', id)
  if (listing && listing.status !== 'VERIFIED') return <Navigate to={`/listings/${id}/unavailable`} replace />
  return (
    <div>
      <PageHeader backTo={`/listings/${id}`} backLabel={S.common.back} eyebrow={refTitle('listing', id)} title={S.buy.plotMapTitle} subtitle={S.buy.plotMapBody} />
      {listing ? <PlotMap listings={[listing]} height="h-[70vh]" aspect={1.4} /> : null}
    </div>
  )
}
