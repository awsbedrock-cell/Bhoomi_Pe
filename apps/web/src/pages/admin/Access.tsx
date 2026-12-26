import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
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
          { id: 'e', path: '/admin/employees', label: S.admin.tabEmployees, render: () => <EntityScreen entity="employee" detailPath="/admin/employees/:id" actor={actor} staffView canCreate canEdit createFixed={{ status: 'ACTIVE', createdBy: persona.employeeId, approvedBy: '', deactivationReason: '' }} editFields={['teamLeadId', 'linkedAccountId']} columns={['name', 'role', 'employeeType', 'company', 'area', 'companyEmail', 'status', 'createdBy', 'approvedBy']} /> },
          { id: 'p', path: '/admin/access', label: S.admin.tabPermissions, render: () => <EntityScreen entity="permissionChangeRequest" detailPath="/admin/access/requests/:id" actor={actor} staffView canCreate createFields={['employeeId', 'toRole', 'reason']} createFixed={{ requestedBy: persona.employeeId, approvedBy: '', status: 'PENDING', fromRole: '' }} columns={['employeeId', 'fromRole', 'toRole', 'requestedBy', 'approvedBy', 'status']} /> },
          { id: 'r', path: '/admin/access/roles', label: S.admin.tabRoles, render: () => <EntityScreen entity="role" detailPath="/admin/access/roles/:id" actor={actor} staffView columns={['label', 'kind', 'usedIn', 'adminLevel']} statusTabs={false} /> },
          { id: 'a', path: '/admin/accounts', label: S.admin.tabAccounts, render: () => <EntityScreen entity="account" detailPath="/admin/accounts/:id" actor={actor} staffView columns={['name', 'mobileDisplay', 'language', 'journeys', 'signInMethods', 'status', 'recoveryReason', 'createdAt']} /> },
          { id: 'log', path: '/admin/audit', label: S.admin.tabAudit, render: () => <EntityScreen entity="auditLog" detailPath="/admin/audit/:id" actor={actor} staffView columns={['createdAt', 'actorLabel', 'actorRole', 'action', 'targetId', 'result', 'detail']} statusTabs={false} /> },
          { id: 'matrix', path: '/admin/access/matrix', label: S.admin.tabMatrix, render: () => <PermissionMatrix /> },
          { id: 'n', path: '/admin/notifications', label: S.admin.tabNotifications, render: () => <EntityScreen entity="notification" detailPath="/admin/notifications/:id" actor={actor} staffView statusTabs={false} columns={['createdAt', 'recipientRole', 'recipientAccountId', 'title', 'read']} /> },
          { id: 'ev', path: '/admin/analytics', label: S.admin.tabEvents, render: () => <EntityScreen entity="analyticsEvent" detailPath="/admin/analytics/:id" actor={actor} staffView statusTabs={false} columns={['createdAt', 'type', 'role', 'entityId']} /> },
        ]}
      />
    </div>
  )
}
