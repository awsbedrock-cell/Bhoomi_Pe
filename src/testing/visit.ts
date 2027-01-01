/** testing/visit.ts — who can open a page and with which real records; used by the page tests, the render check and the journeys. */
import { personas } from '../data/persona'
import { api, matches } from '../store/api'
import { currentPersona, signInPersona } from '../store/session'
import { metaOf, type EntityKey } from '../store/registry'
import { mayOpen, viewUser } from '../view/context'
import type { SitePage } from '../view/types'

/** One persona per role that may open the page. */
export const visitors = (page: SitePage): string[] => personas.filter((p) => mayOpen(page, p.role)).map((p) => p.id)

/** Addresses of the page for the person signed in now: one record per status, so every state of the page is seen. */
export function routesFor(page: SitePage, max = 6): string[] {
  const names = [...page.route.matchAll(/:(\w+)/g)].map((m) => m[1])
  if (!names.length) return [page.route]
  // A form of several steps has one address per step.
  const steps = [...new Set(Object.values(page.slots).flat().map((b) => b.props?.step).filter((x): x is string => typeof x === 'string'))]
  if (!page.record) return steps.map((x) => page.route.replace(`:${names[0]}`, x))
  const { entity, param, mine } = page.record
  const status = metaOf(entity as EntityKey).statusField ?? 'id'
  const byStatus = new Map<string, string>()
  const ctx = { params: {}, user: viewUser(), page }
  for (const row of api.list(entity)) if (!mine || matches(mine, row, ctx)) { const k = String(row[status]); if (!byStatus.has(k)) byStatus.set(k, row.id) }
  return [...byStatus.values()].slice(0, max).map((id) => page.route.replace(`:${param}`, id)).filter((r) => !r.includes(':'))
}
/** The first address of a page for one persona, or '' when that persona has no record for it. */
export function addressFor(page: SitePage, personaId: string): string {
  const now = currentPersona().id
  signInPersona(personaId)
  const at = routesFor(page)[0] ?? ''
  signInPersona(now)
  return at
}
