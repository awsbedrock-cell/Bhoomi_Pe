/**
 * Small admin screens that are one list or one panel each. Every export is its own route in the App router.
 */
import { useParams } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { EntityListPage } from '../../components/entity/EntityPages'
import { EntityScreen } from '../../components/entity/EntityScreen'
import { HighDemand } from '../../components/operations/OpsPanels'
import { DeskTiles } from '../../components/operations/DeskTiles'
import { RecordSearch } from './SupportWorkbench'

/** Listings approved for internal use (Listing Verification: INTERNAL_APPROVED). */
export function Pipeline() {
  return <EntityListPage entity="listing" title={S.ops.pipelineTitle} subtitle={S.ops.pipelineBody} filter={(r) => r.status === 'INTERNAL_APPROVED'} columns={['listingId', 'title', 'district', 'status', 'submittedAt']} detailPath="/admin/verification/:id" statusTabs={false} />
}

/** "Find anything": plain-words search limited to what the role may open (Support Portal FR-003). */
export function FindAnything() {
  return (
    <div>
      <PageHeader title={S.ops.findTitle} subtitle={S.ops.findBody} />
      <RecordSearch />
    </div>
  )
}

/** Same task state on phone and desktop (Support Portal Direction). */
export function Devices() {
  const { persona } = useSession()
  return (
    <div>
      <PageHeader title={S.ops.devicesTitle} subtitle={S.ops.devicesBody} />
      <h2 className="mb-s3 text-lg font-extrabold text-content">{S.ops.devicesQueue}</h2>
      <DeskTiles role={persona.role} />
    </div>
  )
}

export function HighDemandPage() {
  return (
    <div>
      <PageHeader title={S.ops.highDemandTitle} subtitle={S.ops.highDemandBody} />
      <HighDemand />
    </div>
  )
}

/** Buyer requests by type (Request Hub), opening each on its own page. */
export function BuyerRequests() {
  return <EntityListPage entity="buyerLead" title={S.ops.buyerRequestsTitle} subtitle={S.ops.buyerRequestsBody} columns={['name', 'actionType', 'source', 'listingId', 'status', 'createdAt']} detailPath="/admin/buyer-requests/:id" createPath="/admin/buyer-requests/new" />
}

/** A second Admin approves or rejects new Admins and Admin-level access changes (PD-012, PD-019). */
export function Approvals() {
  const { actor } = useSession()
  return (
    <div className="space-y-s6">
      <PageHeader title={S.staff.approvalsTitle} subtitle={S.staff.approvalsBody} />
      <Card>
        <h2 className="mb-s3 text-lg font-extrabold text-content">{S.ops.approvalsEmployees}</h2>
        <EntityScreen entity="employee" actor={actor} staffView filter={(r) => r.status === 'PENDING_ADMIN_APPROVAL'} columns={['name', 'role', 'createdBy', 'createdAt']} detailPath="/admin/employees/:id" statusTabs={false} />
      </Card>
      <Card>
        <h2 className="mb-s3 text-lg font-extrabold text-content">{S.ops.approvalsChanges}</h2>
        <EntityScreen entity="permissionChangeRequest" actor={actor} staffView filter={(r) => Boolean(r.isAdminLevel) && r.status === 'PENDING'} columns={['employeeId', 'fromRole', 'toRole', 'requestedBy', 'createdAt']} detailPath="/admin/access/requests/:id" statusTabs={false} />
      </Card>
    </div>
  )
}

/** Partner field agent requests: approve or reject (User Onboarding FR-008). */
export function FieldAgentRequests() {
  return <EntityListPage entity="employee" title={S.staff.agentsTitle} subtitle={S.staff.agentsBody} filter={(r) => r.employeeType === 'EXTERNAL_FIELD_AGENT'} columns={['name', 'mobile', 'company', 'area', 'status', 'createdAt']} detailPath="/admin/employees/:id" />
}

/** A field person's own monitoring tasks only (Remote Monitoring Operations). */
export function FieldTasks() {
  const { persona } = useSession()
  const mine = (r: Record<string, unknown>) => r.assignedTo === persona.employeeId || r.assigneeId === persona.employeeId || persona.role === 'ADMIN'
  return <EntityListPage entity="monitoringFieldTask" title={S.ops.fieldTasksTitle} subtitle={S.ops.fieldTasksBody} filter={mine} columns={['listingId', 'kind', 'dueDate', 'status']} detailPath="/field/tasks/:id" />
}

/** AI suggestions for one listing review — help only, never a decision (AI Assistance PD-001). */
export function AiPanel() {
  const { id: listingId = '' } = useParams()
  const rows = useRows('aiSuggestion').filter((r) => r.subjectId === listingId || r.listingId === listingId)
  return (
    <EntityListPage entity="aiSuggestion" title={S.ops.aiPanelTitle} subtitle={S.ops.aiPanelBody} backTo={`/admin/verification/${listingId}`} filter={(r) => rows.some((x) => x.id === r.id)} columns={['surface', 'suggestionType', 'state', 'createdAt']} detailPath="/admin/ai/suggestions/:id" statusTabs={false} />
  )
}
