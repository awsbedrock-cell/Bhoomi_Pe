import { useSession } from '@shared/store/session'
import { useRows } from '@shared/store/store'
import { brand } from '@shared/config/brand'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { EntityScreen } from '../../components/entity/EntityScreen'

/** Owner view of their documents: upload, see review status; sharing rules are BhoomiPe's (Document Access Control). */
export default function SellerDocuments() {
  const { persona, actor } = useSession()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const mine = new Set(useRows('listing').filter((l) => seller && l.sellerId === seller.id).map((l) => l.id))
  return (
    <div>
      <PageHeader title={S.seller.documentsTitle} subtitle={fill(S.seller.documentsSubtitle, { brand: brand.name })} />
      <EntityScreen
        entity="listingDocument"
        actor={actor}
        staffView={false}
        filter={(r) => mine.has(String(r.listingId))}
        columns={['listingId', 'documentType', 'fileName', 'reviewStatus', 'availabilityLabel']}
        canCreate={mine.size > 0}
        createLabel={S.seller.uploadDocument}
        createFields={['listingId', 'documentType', 'fileName']}
        createFixed={{ permission: 'PRIVATE', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', uploadedByUserId: persona.accountId, changeReason: '', uploadedAt: new Date().toISOString() }}
      />
    </div>
  )
}
