/** view/context.ts — who uses the page, whether they may, and the record it is about. */
import { useEffect, useSyncExternalStore } from 'react'
import { liveMode } from '../platform/live'
import { ACCESS, type AccessKey } from '../config/access'
import { nowIso, nowMs } from '../lib/clock'
import { useLanguage } from '../lib/i18n'
import { nav } from '../lib/nav'
import { pages } from '../pages'
import { api, matches } from '../store/api'
import { currentActor, currentPersona, currentSession, useSession } from '../store/session'
import { endOldRequests } from '../store/steps'
import { db } from '../store/store'
import type { Ctx, SitePage, ViewUser } from './types'

export function viewUser(): ViewUser {
  const p = currentPersona()
  const account = db.get('account', p.accountId)
  const employee = db.get('employee', p.employeeId)
  return {
    id: p.accountId, role: p.role, name: String(employee?.name ?? account?.name ?? p.label.split(' — ')[0]), mobile: String(account?.mobile ?? ''),
    sellerId: p.sellerId, brokerId: p.brokerId, employeeId: p.employeeId, sessionId: currentSession().guestSessionId,
    isGuest: p.role === 'GUEST', isStaff: Boolean(p.employeeId), live: liveMode,
  }
}
/** Blocks with `records` only say that a part also saves or reads another entity; there is nothing more to draw for them. */
export const drawnPages: SitePage[] = pages.map((p) => ({ ...p, slots: Object.fromEntries(Object.entries(p.slots).map(([k, v]) => [k, v.filter((b) => !b.props?.records)])) }))
export const mayOpen = (page: SitePage, role: string): boolean => (ACCESS[page.access as AccessKey] as readonly string[]).includes(role)
export const pageOf = (id: string): SitePage => {
  const page = pages.find((p) => p.id === id)
  if (!page) throw new Error(`no page "${id}"`)
  return page
}

const pattern = (route: string) => new RegExp(`^${route.replace(/:\w+/g, '[^/]+')}$`)
/** The page behind a link. Fixed routes win over routes with a parameter. */
export function pageAt(path: string): SitePage | undefined {
  const at = path.split('?')[0]
  return pages.find((p) => p.route === at) ?? pages.find((p) => p.route.includes(':') && pattern(p.route).test(at))
}
/** May this person follow the link? Links that lead to a refusal are not shown. */
export const mayFollow = (to: string, role: string): boolean => { const p = pageAt(to); return Boolean(p && mayOpen(p, role)) }

/** Moments that conditions on dates compare with; the hours come from the settings (Site Visit TR-011). */
const moments = () => {
  const s = db.all('appSetting')[0]
  const at = (hours: number) => new Date(nowMs() + hours * 3_600_000).toISOString()
  return { now: nowIso(), dayAgo: at(-24), soon: at(24), resultDue: at(-Number(s?.visitNoOutcomeFlagHours ?? 24)), confirmBy: at(Number(s?.visitUnconfirmedFlagHours ?? 24)) }
}

export type PageState = 'ok' | 'signIn' | 'refused' | 'missing'
export function usePage(id: string, params: Record<string, string>): { page: SitePage; ctx: Ctx; state: PageState } {
  useSession()
  useLanguage()
  useSyncExternalStore(api.subscribe, api.version, api.version)
  const page = pageOf(id)
  const user = viewUser()
  const ctx: Ctx = { params, user, page, ...moments() }
  let state: PageState = 'ok'
  if (!mayOpen(page, user.role)) state = user.isGuest ? 'signIn' : 'refused'
  else if (page.record) {
    // A shared link comes from a broker or from another buyer.
    const row = api.get(page.record.entity, params[page.record.param] ?? '') ?? (page.record.entity === 'brokerShareEvent' ? api.get('buyerShareEvent', params[page.record.param] ?? '') : undefined)
    if (!row || (page.record.mine && !matches(page.record.mine, row, ctx))) state = 'missing'
  }
  // Land that was for sale and is not now has its own page, with similar land.
  const asleep = state === 'missing' && page.record?.entity === 'listing' && page.route === '/listings/:id' && ['PAUSED', 'HOLD', 'ARCHIVED'].includes(String(api.get('listing', params.id ?? '')?.status))
  useEffect(() => { if (asleep) nav.replace(`/listings/${params.id}/unavailable`) }, [asleep, params.id])
  const stopped = state === 'refused' && user.isStaff
  // What staff may not open is kept in the staff log (Access Control §17); old requests end by themselves.
  useEffect(() => { if (stopped) db.blocked('page.open', 'page', id, 'Role has no permission for this page', currentActor()) }, [stopped, id])
  useEffect(endOldRequests, [id])
  return { page, ctx, state }
}
/** The roles that may open a page, in words, for the refusal. */
export const rolesOf = (page: SitePage): string[] => [...ACCESS[page.access as AccessKey]]
