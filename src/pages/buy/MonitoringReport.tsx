import { useParams } from 'react-router-dom'
import { date, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { useRecord, useRows } from '../../store/store'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { KeyValueList } from '../../components/ui/KeyValueList'
import { refTitle } from '../../components/entity/labels'

/** Field report for the owner: notes, boundary walk, how sure we are of the place, and photos — approved reports only (Monitoring BR-003). */
export default function MonitoringReport() {
  const { id = '' } = useParams()
  const report = useRecord('fieldReport', id)
  const photos = useRows('fieldReportPhoto').filter((p) => p.reportId === id || p.fieldReportId === id)
  if (!report || report.adminStatus !== 'APPROVED') return <PageHeader backTo="/buyer/monitoring" backLabel={S.common.back} title={S.common.notFound} />
  return (
    <div className="max-w-2xl space-y-s6">
      <PageHeader backTo="/buyer/monitoring" backLabel={S.common.back} eyebrow={refTitle('listing', String(report.listingId))} title={S.buy.reportTitle} subtitle={date(report.visitDate)} />
      <Alert tone="info">{S.buy.reportScope}</Alert>
      <Card>
        <KeyValueList items={[
          { key: 'sum', label: humanize('summary'), value: String(report.summary || S.common.none) },
          { key: 'walk', label: humanize('boundary_walk'), value: humanize(String(report.boundaryWalkOutcome || report.geoCheck || '')) },
          { key: 'geo', label: humanize('geo_check'), value: humanize(String(report.geoCheck ?? '')) },
          { key: 'flags', label: humanize('status'), value: ((report.statusFlags as string[]) ?? []).map((f) => humanize(f)).join(', ') || S.common.none },
          { key: 'photos', label: S.sell.photosTitle, value: String(photos.length) },
        ]} />
      </Card>
    </div>
  )
}
