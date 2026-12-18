import { useSession } from '../../store/session'
import { useRows } from '../../store/store'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Section } from '../../components/ui/Section'
import { TabbedEntityScreens } from '../../components/domain/TabbedEntityScreens'
import { EntityScreen } from '../../components/domain/EntityScreen'
import { PlotMap } from '../../components/domain/PlotMap'

/** Boundary edits go through the validation workflow only — this screen is that workflow (BR-001). */
export default function Boundary() {
  const { actor } = useSession()
  const listings = useRows('listing').filter((l) => l.status !== 'ARCHIVED' && l.status !== 'DRAFT')
  return (
    <div>
      <PageHeader title={S.admin.boundaryTitle} subtitle={S.admin.boundarySubtitle} />
      <Section>
        <PlotMap listings={listings} height="h-72" linkPins={false} />
      </Section>
      <TabbedEntityScreens
        tabs={[
          { id: 'b', label: S.admin.tabBoundaries, render: () => <EntityScreen entity="boundaryGeometry" actor={actor} staffView statusTabs={false} canEdit canCreate createFields={['listingId', 'confidenceLevel', 'source', 'polygon', 'verifierNote']} createFixed={{ displayApproved: false, overlapFlag: false, verifierId: '', approvedAt: '' }} columns={['listingId', 'confidenceLevel', 'source', 'displayApproved', 'displayTreatment', 'confidenceLabel', 'overlapFlag']} /> },
          { id: 'm', label: S.admin.tabMedia, render: () => <EntityScreen entity="mediaAsset" actor={actor} staffView columns={['listingId', 'mediaType', 'caption', 'reviewStatus']} /> },
        ]}
      />
    </div>
  )
}
