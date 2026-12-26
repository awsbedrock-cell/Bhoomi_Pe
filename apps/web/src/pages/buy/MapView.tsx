import { S } from '@shared/strings/en'
import { useLoaded, useRows } from '@shared/store/store'
import { PageHeader } from '../../components/ui/PageHeader'
import { Skeleton } from '../../components/ui/Loader'
import { PlotMap } from '../../components/listing/PlotMap'

/** Map of plots: satellite view with verified plot lines on top; only live listings (Plot Map View FR-001). */
export default function MapView() {
  const ready = useLoaded('listing', 'boundaryGeometry')
  const live = useRows('listing').filter((l) => l.status === 'VERIFIED')
  return (
    <div>
      <PageHeader title={S.buy.mapTitle} subtitle={S.buy.mapBody} />
      {ready ? <PlotMap listings={live} height="h-[70vh]" aspect={1.6} /> : <Skeleton className="h-[70vh] w-full" />}
    </div>
  )
}
