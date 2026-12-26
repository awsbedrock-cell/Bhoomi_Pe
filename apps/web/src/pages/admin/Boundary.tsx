import { useSession } from '@shared/store/session'
import { useRows } from '@shared/store/store'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Section } from '../../components/ui/Section'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'
import { PlotMap } from '../../components/listing/PlotMap'

/** Boundary edits go through the validation workflow only — this screen is that workflow (BR-001). */
export default function Boundary() {
  const { actor } = useSession()
  const listings = useRows('listing').filter((l) => l.status !== 'ARCHIVED' && l.status !== 'DRAFT')
  return (
    <div>
      <PageHeader title={S.admin.boundaryTitle} subtitle={S.admin.boundarySubtitle} />
      <Section>
        <PlotMap listings={listings} height="h-72" linkPins={false} aspect={4} />
      </Section>
      <TabbedEntityScreens
        tabs={[
          { id: 'b', path: '/admin/boundary', label: S.admin.tabBoundaries, render: () => <EntityScreen entity="boundaryGeometry" detailPath="/admin/boundary/:id" actor={actor} staffView statusTabs={false} canEdit canCreate createFields={['listingId', 'confidenceLevel', 'source', 'polygon', 'verifierNote']} createFixed={{ displayApproved: false, overlapFlag: false, verifierId: '', approvedAt: '' }} columns={['listingId', 'confidenceLevel', 'source', 'mismatchSeverity', 'documentMapUnclear', 'displayApproved', 'displayTreatment', 'confidenceLabel', 'overlapFlag']} /> },
          { id: 'm', path: '/admin/boundary/media', label: S.admin.tabMedia, render: () => <EntityScreen entity="mediaAsset" detailPath="/admin/boundary/media/:id" actor={actor} staffView columns={['listingId', 'mediaType', 'caption', 'reviewStatus']} /> },
          { id: 'fc', path: '/field/checks', label: S.admin.tabFieldChecks, render: () => <EntityScreen entity="fieldCheckTask" detailPath="/field/checks/:id" actor={actor} staffView canCreate canEdit createFields={['listingId', 'reason', 'note']} createFixed={{ status: 'OPEN', assignedTo: '', outcome: '' }} editFields={['assignedTo', 'outcome', 'note']} columns={['listingId', 'reason', 'assignedTo', 'status', 'outcome', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
