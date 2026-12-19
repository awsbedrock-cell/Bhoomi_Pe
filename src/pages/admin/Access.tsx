import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'
import { PermissionMatrix } from '../../components/operations/OpsPanels'

export default function Access() {
  const { actor, persona } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.accessTitle} subtitle={S.admin.accessSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'e', label: S.admin.tabEmployees, render: () => <EntityScreen entity="employee" actor={actor} staffView canCreate canEdit createFixed={{ status: 'ACTIVE', createdBy: persona.employeeId, approvedBy: '', deactivationReason: '' }} editFields={['teamLeadId', 'linkedAccountId']} columns={['name', 'role', 'employeeType', 'company', 'area', 'companyEmail', 'status', 'createdBy', 'approvedBy']} /> },
          { id: 'p', label: S.admin.tabPermissions, render: () => <EntityScreen entity="permissionChangeRequest" actor={actor} staffView canCreate createFields={['employeeId', 'toRole', 'reason']} createFixed={{ requestedBy: persona.employeeId, approvedBy: '', status: 'PENDING', fromRole: '' }} columns={['employeeId', 'fromRole', 'toRole', 'requestedBy', 'approvedBy', 'status']} /> },
          { id: 'r', label: S.admin.tabRoles, render: () => <EntityScreen entity="role" actor={actor} staffView columns={['label', 'kind', 'usedIn', 'adminLevel']} statusTabs={false} /> },
          { id: 'a', label: S.admin.tabAccounts, render: () => <EntityScreen entity="account" actor={actor} staffView columns={['name', 'mobileDisplay', 'language', 'journeys', 'signInMethods', 'status', 'recoveryReason', 'createdAt']} /> },
          { id: 'log', label: S.admin.tabAudit, render: () => <EntityScreen entity="auditLog" actor={actor} staffView columns={['createdAt', 'actorLabel', 'actorRole', 'action', 'targetId', 'result', 'detail']} statusTabs={false} /> },
          { id: 'matrix', label: S.admin.tabMatrix, render: () => <PermissionMatrix /> },
          { id: 'n', label: S.admin.tabNotifications, render: () => <EntityScreen entity="notification" actor={actor} staffView statusTabs={false} columns={['createdAt', 'recipientRole', 'recipientAccountId', 'title', 'read']} /> },
          { id: 'ev', label: S.admin.tabEvents, render: () => <EntityScreen entity="analyticsEvent" actor={actor} staffView statusTabs={false} columns={['createdAt', 'type', 'role', 'entityId']} /> },
        ]}
      />
    </div>
  )
}
