import { useSession } from '../../store/session'
import { useRows } from '../../store/store'
import { S } from '../../strings/en'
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
          { id: 'b', label: S.admin.tabBoundaries, render: () => <EntityScreen entity="boundaryGeometry" actor={actor} staffView statusTabs={false} canEdit canCreate createFields={['listingId', 'confidenceLevel', 'source', 'polygon', 'verifierNote']} createFixed={{ displayApproved: false, overlapFlag: false, verifierId: '', approvedAt: '' }} columns={['listingId', 'confidenceLevel', 'source', 'mismatchSeverity', 'documentMapUnclear', 'displayApproved', 'displayTreatment', 'confidenceLabel', 'overlapFlag']} /> },
          { id: 'm', label: S.admin.tabMedia, render: () => <EntityScreen entity="mediaAsset" actor={actor} staffView columns={['listingId', 'mediaType', 'caption', 'reviewStatus']} /> },
          { id: 'fc', label: S.admin.tabFieldChecks, render: () => <EntityScreen entity="fieldCheckTask" actor={actor} staffView canCreate canEdit createFields={['listingId', 'reason', 'note']} createFixed={{ status: 'OPEN', assignedTo: '', outcome: '' }} editFields={['assignedTo', 'outcome', 'note']} columns={['listingId', 'reason', 'assignedTo', 'status', 'outcome', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
