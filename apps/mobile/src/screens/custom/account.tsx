/** Account and staff screens — Profile (journeys, demo persona switch, sign out), Dashboard, Sell start, Staff home desk tiles. */
import { Pressable, Text, View } from 'react-native'
import { Redirect, router } from 'expo-router'
import { ACCESS } from '@shared/config/access'
import { DESK_TILES, type DeskTile } from '@shared/config/staffDesk'
import { personas } from '@shared/data/persona'
import { fill, humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db, useRecord, useRows } from '@shared/store/store'
import { setReturnTo, signOut, useSession } from '@shared/store/session'
import { Screen } from '../../components/ui/Screen'
import { Badge, Card, Row } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Body, H1, H2, Small } from '../../components/ui/Text'

const go = (p: string) => router.navigate(p as never)

export function Profile() {
  const session = useSession()
  const { persona, isGuest, isStaff } = session
  const account = useRecord('account', persona.accountId)
  const journeys = (account?.journeys as string[] | undefined) ?? []
  return (
    <Screen title={S.profile.title} testID="profile">
      <H1>{isGuest ? S.auth.signIn : persona.label}</H1>
      {account ? <Small>+91 {String(account.mobile)}</Small> : null}
      {isGuest ? <Button testID="profile-signin" onPress={() => go('/login')}>{S.auth.signIn}</Button> : null}
      {journeys.length ? (
        <Card>
          <H2>{S.profile.journeysTitle}</H2>
          <View className="mt-s2 flex-row flex-wrap gap-s2">{journeys.map((j) => <Badge key={j} tone="primary">{humanize(j)}</Badge>)}</View>
          <Row title={S.profile.addJourney} icon="sell" onPress={() => go('/account/add-journey')} />
        </Card>
      ) : null}
      {!isGuest && !isStaff ? (
        <Card>
          <Row title={S.profile.changePhoneTitle} icon="phone" onPress={() => go('/account/change-phone')} />
          <Row title={S.nav.notifications} icon="bell" onPress={() => go('/notifications')} />
          <Row title={S.profile.deleteTitle} icon="close" onPress={() => go('/account/delete')} />
        </Card>
      ) : null}
      {isStaff ? <Small>{S.profile.staffNote}</Small> : null}
      <Card>
        <H2>{S.auth.demoPersona}</H2>
        <Small>{S.mobile.personaHint}</Small>
        {personas.map((p) => (
          <Row key={p.id} testID={`persona-${p.id}`} title={p.label} hint={humanize(p.role)} right={p.id === session.personaId ? <Icon name="check" color="success" /> : undefined} onPress={() => { session.setPersona(p.id); router.replace((p.role === 'GUEST' ? '/' : '/dashboard') as never) }} />
        ))}
      </Card>
      {!isGuest ? <Button variant="secondary" testID="sign-out" onPress={() => { signOut(); router.replace('/' as never) }}>{S.profile.signOut}</Button> : null}
    </Screen>
  )
}

export function Dashboard() {
  const { persona, isGuest, isStaff } = useSession()
  const saved = useRows('savedListing').filter((s) => !s.deletedAt && s.buyerId === persona.accountId)
  const listings = useRows('listing').filter((l) => persona.sellerId && l.sellerId === persona.sellerId)
  if (isGuest) return <Redirect href={'/login' as never} />
  if (isStaff) return <Redirect href={'/staff' as never} />
  return (
    <Screen title={fill(S.dashboard.roleLabel, { role: humanize(persona.role) })} testID="dashboard">
      <H1>{fill(S.dashboard.greeting, { name: persona.label.split(' — ')[0] })}</H1>
      <Body className="text-content-subtle">{S.dashboard.subtitle}</Body>
      <Card>
        <Row title={S.dashboard.saved} hint={String(saved.length)} icon="heart" onPress={() => go('/buyer/saved')} />
        <Row title={S.buy.visitsTitle} icon="pin" onPress={() => go('/buyer/visits')} />
        <Row title={S.buy.dealsTitle} icon="doc" onPress={() => go('/buyer/deals')} />
        {persona.sellerId ? <Row title={S.dashboard.myListings} hint={String(listings.length)} icon="sell" onPress={() => go('/seller/listings')} /> : null}
        {persona.brokerId ? <Row title={S.nav.brokerHome} icon="queue" onPress={() => go('/broker/work')} /> : null}
      </Card>
    </Screen>
  )
}

export function SellStart() {
  const { persona, isGuest, isStaff } = useSession()
  const sellers = useRows('seller')
  const brokers = useRows('broker')
  const account = useRecord('account', persona.accountId)
  if (isStaff) return <Redirect href={'/staff' as never} />
  if (isGuest) {
    setReturnTo('/sell')
    return <Redirect href={'/signup/language' as never} />
  }
  const journeys = (account?.journeys as string[] | undefined) ?? []
  if (persona.role === 'BROKER' || journeys.includes('BROKER')) return <Redirect href={(brokers.some((b) => b.accountId === persona.accountId) ? '/broker' : '/sell/broker-area') as never} />
  if (journeys.includes('SELLER') || persona.role === 'SELLER') return <Redirect href={(sellers.some((s) => s.accountId === persona.accountId) ? '/seller' : '/sell/seller-type') as never} />
  return <Redirect href={'/signup/land' as never} />
}

function tileCount(t: DeskTile): number | null {
  if (!t.count) return null
  const c = t.count
  return db.all(c.entity).filter((r) => (c.notEmpty ? Boolean(r[c.field]) : (c.in ?? []).includes(r[c.field]))).length
}

export function StaffHome() {
  const { persona } = useSession()
  const employee = useRecord('employee', persona.employeeId)
  useRows('employee')
  const tiles = DESK_TILES.filter((t) => (ACCESS[t.access] as readonly string[]).includes(persona.role))
  return (
    <Screen testID="staff-home">
      <H1>{fill(S.staff.homeTitle, { name: String(employee?.name ?? persona.label).split(' — ')[0] })}</H1>
      <Body className="text-content-subtle">{S.staff.homeBody}</Body>
      <View className="flex-row flex-wrap gap-s3" testID="desk-tiles">
        {tiles.map((t) => {
          const n = tileCount(t)
          return (
            <Pressable key={t.id} testID={`tile-${t.id}`} onPress={() => go(t.to)} className="w-[47%] gap-s2 rounded-lg border border-border bg-surface-raised p-s4">
              <View className="h-9 w-9 items-center justify-center rounded-pill bg-primary-soft"><Icon name={t.icon} color="primary" /></View>
              <Text className="font-bold text-content">{S.desk[t.id as keyof typeof S.desk] as string}</Text>
              {n != null ? <Text className="text-2xl font-extrabold text-content">{n}</Text> : null}
            </Pressable>
          )
        })}
      </View>
    </Screen>
  )
}

export function NotFound() {
  return (
    <Screen title={S.notFound.title}>
      <H1>{S.notFound.title}</H1>
      <Body>{S.notFound.body}</Body>
      <Button onPress={() => router.replace('/' as never)}>{S.notFound.home}</Button>
    </Screen>
  )
}
