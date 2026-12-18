import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Alert } from '../../components/ui/Alert'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function AiAssist() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.aiTitle} subtitle={S.admin.aiSubtitle} />
      <div className="mb-s4">
        <Alert tone="warning">{S.admin.aiLabel}</Alert>
      </div>
      <EntityScreen entity="aiSuggestion" actor={actor} staffView columns={['surface', 'subjectId', 'suggestionType', 'content', 'distinctSourceFamilies', 'state', 'reviewerAction']} />
    </div>
  )
}
