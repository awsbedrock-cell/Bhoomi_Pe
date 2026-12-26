import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function TrustContentAdmin() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.trustTitle} subtitle={S.admin.trustSubtitle} />
      <EntityScreen entity="trustContent" actor={actor} staffView canCreate canEdit createFixed={{ status: 'DRAFT', sourceFlagged: false, reviewNote: '', createdBy: '' }} columns={['title', 'listingId', 'geographyId', 'contentType', 'language', 'status', 'buyerVisible']} />
    </div>
  )
}
