import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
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
          { id: 's', path: '/admin/ai/suggestions', label: S.admin.tabSuggestions, render: () => <EntityScreen entity="aiSuggestion" detailPath="/admin/ai/suggestions/:id" actor={actor} staffView columns={['surface', 'subjectId', 'suggestionType', 'content', 'distinctSourceFamilies', 'state', 'reviewerAction']} /> },
          { id: 'g', path: '/admin/ai', label: S.admin.tabGuardrails, render: () => <EntityScreen entity="aiGuardrail" detailPath="/admin/ai/features/:id" actor={actor} staffView canCreate canEdit createFields={['surface', 'suggestionType', 'version', 'requiresMultiSource', 'minSignals', 'inputAllowlist']} createFixed={{ status: 'DRAFT', draftedBy: '', approvedBy: '', disabledReason: '' }} columns={['surface', 'suggestionType', 'version', 'requiresMultiSource', 'minSignals', 'status', 'approvedBy']} /> },
          { id: 'supp', path: '/admin/ai/suppressions', label: S.ops.aiSuppressionsTab, render: () => <EntityScreen entity="aiSuppression" detailPath="/admin/ai/suppressions/:id" actor={actor} staffView canCreate columns={['scope', 'surface', 'reason', 'createdAt']} /> },
          { id: 'inc', path: '/admin/ai/incidents', label: S.ops.aiIncidentsTab, render: () => <EntityScreen entity="aiIncident" detailPath="/admin/ai/incidents/:id" actor={actor} staffView canCreate columns={['type', 'source', 'status', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
