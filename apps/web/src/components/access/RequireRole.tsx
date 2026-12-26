import type { ReactNode } from 'react'
import { useSession } from '@shared/store/session'
import { EmptyState } from '../ui/EmptyState'
import { ButtonLink } from '../ui/Button'
import { S } from '@shared/strings/en'

/** Gate a screen by role. Guests asked for a customer screen are sent to sign in. */
export function RequireRole({ roles, children }: { roles: readonly string[]; children: ReactNode }) {
  const { persona, isGuest } = useSession()
  if (roles.includes(persona.role)) return <>{children}</>
  if (isGuest)
    return <EmptyState title={S.common.signInRequired} body={S.common.signInRequiredBody} action={<ButtonLink to="/signup/language">{S.common.goToSignIn}</ButtonLink>} />
  return <EmptyState title={S.common.noPermission} body={S.common.noPermissionHint} />
}
