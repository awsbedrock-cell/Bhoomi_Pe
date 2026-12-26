import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { EMPLOYEE_TEAMS } from '@shared/data/role'
import { EMPLOYEE_TYPES } from '@shared/data/employee'
import { persist } from '@shared/lib/persist'
import { fill, humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db, useRecord, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { OnboardingFrame, ChoiceCard } from '../../components/onboarding/OnboardingFrame'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { SelectField, TextField } from '../../components/ui/Field'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { KeyValueList } from '../../components/ui/KeyValueList'
import { refTitle } from '@shared/lib/labels'

type Draft = { team: string; role: string; employeeType: string; name: string; companyEmail: string; mobile: string; personalMobile: string; teamLeadId: string; tempUntil: string; createdId: string }
const KEY = 'employee:draft'
const EMPTY: Draft = { team: '', role: '', employeeType: 'INTERNAL', name: '', companyEmail: '', mobile: '', personalMobile: '', teamLeadId: '', tempUntil: '', createdId: '' }
const STEPS = ['role', 'details', 'access', 'review'] as const

function useDraft(): [Draft, (p: Partial<Draft>) => void] {
  const [d, setD] = useState<Draft>(() => persist.get<Draft>(KEY, EMPTY))
  return [d, (p) => setD((cur) => { const next = { ...cur, ...p }; persist.set(KEY, next); return next })]
}

/** New employee wizard: team and role → details → access → review → created (User Onboarding FR-010, PD-012). */
export default function NewEmployee({ step }: { step: (typeof STEPS)[number] | 'done' }) {
  const { actor } = useSession()
  const navigate = useNavigate()
  const [d, set] = useDraft()
  const [errors, setErrors] = useState<string[]>([])
  const employees = useRows('employee')
  const created = useRecord('employee', d.createdId)
  const n = STEPS.indexOf(step as (typeof STEPS)[number]) + 1
  const back = n > 1 ? `/admin/employees/new/${STEPS[n - 2]}` : '/admin/employees'

  if (step === 'done') {
    if (!created) return <Navigate to="/admin/employees" replace />
    return (
      <OnboardingFrame title={S.staff.createdTitle} footer={<ButtonLink to={`/admin/employees/${created.id}`} className="w-full">{S.common.open}</ButtonLink>}>
        <Alert tone={created.status === 'ACTIVE' ? 'success' : 'info'}>{fill(created.status === 'ACTIVE' ? S.staff.createdActive : S.staff.createdWaiting, { name: String(created.name) })}</Alert>
      </OnboardingFrame>
    )
  }
  if (step !== 'role' && !d.role) return <Navigate to="/admin/employees/new/role" replace />

  const next = () => navigate(`/admin/employees/new/${STEPS[n]}`)
  return (
    <OnboardingFrame step={n} total={STEPS.length} backTo={back} title={[S.staff.stepRole, S.staff.stepDetails, S.staff.stepAccess, S.staff.stepReview][n - 1]} body={step === 'review' ? S.staff.reviewNote : undefined}
      footer={
        step === 'review' ? (
          <Button
            className="w-full"
            onClick={() => {
              const r = db.create('employee', { name: d.name, companyEmail: d.companyEmail, employeeType: d.employeeType, mobile: d.mobile, personalMobile: d.personalMobile, role: d.role, status: 'ACTIVE', teamLeadId: d.teamLeadId, createdBy: actor.id ?? '', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', expiresAt: d.tempUntil ? new Date(d.tempUntil).toISOString() : '' }, actor)
              if (!r.ok) return setErrors([...r.errors, ...Object.values(r.fieldErrors)])
              set({ ...EMPTY, createdId: r.record.id })
              navigate('/admin/employees/new/done')
            }}
            data-testid="employee-create"
          >
            {S.staff.create}
          </Button>
        ) : (
          <Button className="w-full" onClick={next} disabled={step === 'role' ? !d.role : step === 'details' ? !d.name : false}>
            {S.onboarding.continue}
          </Button>
        )
      }
    >
      {step === 'role' ? (
        <>
          <p className="text-sm font-bold text-content-subtle">{S.staff.teamLabel}</p>
          <div role="radiogroup" className="grid gap-s3 sm:grid-cols-2">
            {Object.keys(EMPLOYEE_TEAMS).map((t) => (
              <ChoiceCard key={t} selected={d.team === t} onSelect={() => set({ team: t, role: '' })} title={humanize(t)} />
            ))}
          </div>
          {d.team ? (
            <>
              <p className="pt-s3 text-sm font-bold text-content-subtle">{S.staff.roleLabel}</p>
              <div role="radiogroup" className="space-y-s3">
                {EMPLOYEE_TEAMS[d.team as keyof typeof EMPLOYEE_TEAMS].map((r) => (
                  <ChoiceCard key={r} testId={`role-${r}`} selected={d.role === r} onSelect={() => set({ role: r, employeeType: r === 'FIELD_AGENT' ? d.employeeType : 'INTERNAL' })} title={humanize(r)} />
                ))}
              </div>
            </>
          ) : null}
        </>
      ) : null}
      {step === 'details' ? (
        <>
          {d.role === 'FIELD_AGENT' ? <SelectField id="emp-type" label={S.staff.typeLabel} value={d.employeeType} onChange={(employeeType) => set({ employeeType })} options={EMPLOYEE_TYPES} labels={Object.fromEntries(EMPLOYEE_TYPES.map((t) => [t, humanize(t)]))} allowEmpty={false} /> : null}
          <TextField id="emp-name" label={S.staff.nameLabel} value={d.name} onChange={(name) => set({ name })} required />
          {d.employeeType === 'INTERNAL' ? <TextField id="emp-email" label={S.staff.emailLabel} type="email" value={d.companyEmail} onChange={(companyEmail) => set({ companyEmail })} required /> : <TextField id="emp-mobile" label={S.staff.phoneLabel} type="tel" value={d.mobile} onChange={(mobile) => set({ mobile })} required />}
          <TextField id="emp-personal" label={S.staff.personalPhone} type="tel" value={d.personalMobile} onChange={(personalMobile) => set({ personalMobile })} />
        </>
      ) : null}
      {step === 'access' ? (
        <>
          <SelectField id="emp-lead" label={S.staff.leadLabel} value={d.teamLeadId} onChange={(teamLeadId) => set({ teamLeadId })} options={employees.filter((e) => e.status === 'ACTIVE').map((e) => e.id)} labels={Object.fromEntries(employees.map((e) => [e.id, String(e.name)]))} />
          <TextField id="emp-temp" label={S.staff.tempUntil} type="date" value={d.tempUntil} onChange={(tempUntil) => set({ tempUntil })} />
        </>
      ) : null}
      {step === 'review' ? (
        <Card>
          <KeyValueList items={[
            { key: 'role', label: S.staff.roleLabel, value: humanize(d.role) },
            { key: 'type', label: S.staff.typeLabel, value: humanize(d.employeeType) },
            { key: 'name', label: S.staff.nameLabel, value: d.name },
            { key: 'id', label: d.employeeType === 'INTERNAL' ? S.staff.emailLabel : S.staff.phoneLabel, value: d.companyEmail || d.mobile },
            { key: 'lead', label: S.staff.leadLabel, value: d.teamLeadId ? refTitle('employee', d.teamLeadId) : S.common.none },
            { key: 'temp', label: S.staff.tempUntil, value: d.tempUntil || S.common.none },
          ]} />
        </Card>
      ) : null}
      {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
    </OnboardingFrame>
  )
}
