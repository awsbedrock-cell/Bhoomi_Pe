import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { EMPLOYEE_ROLES } from '@shared/data/role'
import { humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db, useRecord } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { SelectField, TextArea } from '../../components/ui/Field'
import { ErrorList } from '../../components/ui/Alert'
import { EntityTable } from '../../components/entity/EntityTable'

/** Change employee access: every change is a request saved with who and when; Admin-level changes wait for a second Admin (PD-012). */
export default function EmployeeAccess() {
  const { id = '' } = useParams()
  const { actor } = useSession()
  const navigate = useNavigate()
  const emp = useRecord('employee', id)
  const [role, setRole] = useState(String(emp?.role ?? ''))
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const history = db.all('permissionChangeRequest').filter((r) => r.employeeId === id || r.subjectUserId === id)
  return (
    <div className="max-w-3xl space-y-s6">
      <PageHeader backTo={`/admin/employees/${id}`} backLabel={S.common.back} title={S.staff.accessTitle} subtitle={S.staff.accessBody} />
      <Card>
        <div className="grid gap-s4">
          <SelectField id="acc-role" label={S.staff.roleLabel} value={role} onChange={setRole} options={EMPLOYEE_ROLES} labels={Object.fromEntries(EMPLOYEE_ROLES.map((r) => [r, humanize(r)]))} allowEmpty={false} />
          <TextArea id="acc-reason" label={S.common.reasonLabel} value={reason} onChange={setReason} required />
          {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
          <Button
            onClick={() => {
              const r = db.create('permissionChangeRequest', { employeeId: id, fromRole: String(emp?.role ?? ''), toRole: role, subjectUserId: id, changeType: 'ROLE_CHANGE', isAdminLevel: role === 'ADMIN', reason, status: 'PENDING', requestedBy: actor.id ?? '', approvedBy: '', decidedBy: '', decisionReason: '' }, actor)
              if (!r.ok) return setErrors([...r.errors, ...Object.values(r.fieldErrors)])
              navigate(`/admin/access/requests/${r.record.id}`)
            }}
          >
            {S.common.submit}
          </Button>
        </div>
      </Card>
      <Card>
        <EntityTable entity="permissionChangeRequest" rows={history} columns={['fromRole', 'toRole', 'reason', 'status', 'createdAt']} onOpen={(r) => navigate(`/admin/access/requests/${r.id}`)} />
      </Card>
    </div>
  )
}
