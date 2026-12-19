import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Alert } from '../../components/ui/Alert'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function AiAssist() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.aiTitle} subtitle={S.admin.aiSubtitle} />
      <div className="mb-s4">
        <Alert tone="warning">{S.admin.aiLabel}</Alert>
      </div>
      <TabbedEntityScreens
        tabs={[
          { id: 's', label: S.admin.tabSuggestions, render: () => <EntityScreen entity="aiSuggestion" actor={actor} staffView columns={['surface', 'subjectId', 'suggestionType', 'content', 'distinctSourceFamilies', 'state', 'reviewerAction']} /> },
          { id: 'g', label: S.admin.tabGuardrails, render: () => <EntityScreen entity="aiGuardrail" actor={actor} staffView canCreate canEdit createFields={['surface', 'suggestionType', 'version', 'requiresMultiSource', 'minSignals', 'inputAllowlist']} createFixed={{ status: 'DRAFT', draftedBy: '', approvedBy: '', disabledReason: '' }} columns={['surface', 'suggestionType', 'version', 'requiresMultiSource', 'minSignals', 'status', 'approvedBy']} /> },
        ]}
      />
    </div>
  )
}
