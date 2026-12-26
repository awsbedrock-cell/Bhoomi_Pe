/**
 * HubScreen — the mobile screen for a project-hub screen that has no hand-built native layout yet. It is driven by
 * the shared screen catalog (data/screen.ts): title, what the screen is for, the rules it follows, the tables it shows
 * and saves to (as live lists of the shared data), and the screens it leads to. Records open their own route.
 */
import { router, useLocalSearchParams } from 'expo-router'
import type { EntityRecord } from '@shared/lib/entity'
import { humanize } from '@shared/lib/format'
import { screens } from '@shared/data/screen'
import { ENTITY_KEYS, metaOf, type EntityKey } from '@shared/store/registry'
import { db } from '@shared/store/store'
import { S } from '@shared/strings/en'
import { Screen } from '../components/ui/Screen'
import { Badge, Card, Row } from '../components/ui/Card'
import { Body, H1, H2, Small } from '../components/ui/Text'
import { EntityList, RecordFields, TransitionActions, recordTitle } from './entity'
import { ROUTE_TABLE } from './routeTable'

const byTable = new Map<string, EntityKey>()
for (const k of ENTITY_KEYS) {
  const t = metaOf(k).table
  if (t && !byTable.has(t.toLowerCase())) byTable.set(t.toLowerCase(), k)
}
/** Hub table name ("SavedListing", "User") → shared entity key. */
export function entityForTable(table: string): EntityKey | undefined {
  return byTable.get(table.toLowerCase())
}

function findRecord(id: string, prefer: EntityKey[]): { entity: EntityKey; record: EntityRecord } | undefined {
  for (const e of [...prefer, ...ENTITY_KEYS]) {
    const r = db.get(e, id)
    if (r) return { entity: e, record: r }
  }
  return undefined
}

/** Back goes to the nearest static parent route ("/admin/kyc/:id" → "/admin/kyc"). */
const parentOf = (path: string) => path.split('/').filter((s) => !s.startsWith(':')).slice(0, -1).join('/') || '/'

export function HubScreen({ path, component }: { path: string; component?: string }) {
  const params = useLocalSearchParams<Record<string, string>>()
  const screen = screens.find((s) => s.route === path)
  const entities = [...new Set([...(screen?.showsFrom ?? []), ...(screen?.savesTo ?? [])].map(entityForTable).filter((e): e is EntityKey => Boolean(e)))]
  const idParam = Object.values(params).find((v) => typeof v === 'string' && v)
  const found = idParam && /:[A-Za-z]+/.test(path) ? findRecord(idParam, entities) : undefined
  const children = ROUTE_TABLE.filter((r) => r.path !== path && r.path.startsWith(path === '/' ? '/__none__' : `${path}/`) && !r.path.includes(':') && r.kind !== 'redirect')
  const title = screen?.title ?? humanize(component ?? path.split('/').filter((s) => s && !s.startsWith(':')).pop() ?? '')
  return (
    <Screen title={title} backTo={parentOf(path)} testID="hub-screen">
      <H1 testID="hub-title">{title}</H1>
      {screen ? <Body className="text-content-subtle">{screen.summary}</Body> : null}
      {screen?.ruleIds.length ? (
        <Card className="gap-s2">
          <Small>{S.mobile.rules}</Small>
          <Badge tone="info">{screen.ruleIds.join(' · ')}</Badge>
        </Card>
      ) : null}
      {found ? (
        <>
          <H2>{recordTitle(found.entity, found.record)}</H2>
          <TransitionActions entity={found.entity} record={found.record} />
          <RecordFields entity={found.entity} record={found.record} />
        </>
      ) : null}
      {!found ? entities.slice(0, 4).map((e) => <EntityList key={e} entity={e} testID={`list-${e}`} />) : null}
      {children.length ? (
        <Card>
          <H2>{S.mobile.moreScreens}</H2>
          {children.map((c) => (
            <Row key={c.path} title={screens.find((s) => s.route === c.path)?.title ?? humanize(c.path.split('/').pop())} hint={c.path} onPress={() => router.navigate(c.path as never)} />
          ))}
        </Card>
      ) : null}
    </Screen>
  )
}
