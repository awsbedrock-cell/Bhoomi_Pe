/** Guard — the same role check as web's RequireRole: a route's access key (config/access.ts) lists the roles that may open it. */
import type { ReactNode } from 'react'
import { router } from 'expo-router'
import { ACCESS, type AccessKey } from '@shared/config/access'
import { S } from '@shared/strings/en'
import { useSession, setReturnTo } from '@shared/store/session'
import { Screen } from './ui/Screen'
import { Body, H1 } from './ui/Text'
import { Button } from './ui/Button'

export function Guard({ access, path, children }: { access: AccessKey; path: string; children: ReactNode }) {
  const { persona, isGuest } = useSession()
  const roles = ACCESS[access] as readonly string[]
  if (roles.includes(persona.role)) return <>{children}</>
  if (isGuest) {
    return (
      <Screen title={S.common.signInRequired}>
        <H1>{S.common.signInRequired}</H1>
        <Body>{S.common.signInRequiredBody}</Body>
        <Button testID="guard-signin" onPress={() => { setReturnTo(path); router.navigate('/login') }}>{S.common.goToSignIn}</Button>
      </Screen>
    )
  }
  return (
    <Screen title={S.common.noPermission}>
      <H1>{S.common.noPermission}</H1>
      <Body>{S.mobile.noPermissionHint}</Body>
      <Button variant="secondary" onPress={() => router.navigate('/account')}>{S.tabs.profile}</Button>
    </Screen>
  )
}
