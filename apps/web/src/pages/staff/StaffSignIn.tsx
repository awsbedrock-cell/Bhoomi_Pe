import { useNavigate } from 'react-router-dom'
import { personas } from '@shared/data/persona'
import { S } from '@shared/strings/en'
import { useSession } from '@shared/store/session'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Card } from '../../components/ui/Card'

/** Employees sign in through company login (mock until SSO exists — User Onboarding PD-009). */
export default function StaffSignIn() {
  const navigate = useNavigate()
  const { setPersona } = useSession()
  const staff = personas.filter((p) => p.employeeId)
  return (
    <OnboardingFrame backTo="/signup/phone" title={S.staff.signInTitle} body={S.staff.signInBody}>
      <Card padded={false} className="divide-y divide-border">
        {staff.map((p) => (
          <button key={p.id} type="button" className="flex w-full items-center gap-s3 px-s4 py-s3 text-left hover:bg-muted" onClick={() => { setPersona(p.id); navigate('/staff') }} data-testid={`staff-${p.id}`}>
            <span className="flex h-9 w-9 items-center justify-center rounded-pill bg-primary text-sm font-bold text-on-primary">{p.label.charAt(0)}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-content">{p.label}</span>
              <span className="block truncate text-xs text-content-subtle">{p.email}</span>
            </span>
          </button>
        ))}
      </Card>
    </OnboardingFrame>
  )
}
