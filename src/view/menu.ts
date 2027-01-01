/** view/menu.ts — the main tabs, and the menu with everything a person may open. */
import { PHONE_TABS } from '../config/navigation'
import type { IconName } from '../config/icons'
import { t } from '../lib/i18n'
import { nav } from '../lib/nav'
import { runHandler } from '../store/handlers'
import { useSession } from '../store/session'
import { mayFollow } from './context'
import { unreadFor, useTiles } from './parts'
import type { Ctx } from './types'

export type Link = { to: string; label: string; icon: IconName; on: boolean; count: number }
const TAB_NAME: Record<string, string> = { buy: 'Buy', map: 'Map', saved: 'Saved', sell: 'Sell', profile: 'Profile', signIn: 'Sign in', staffHome: 'Home', queue: 'Queue', find: 'Find' }
type Item = [string, string, IconName]
const GROUPS: { title: string; items: Item[] }[] = [
  { title: 'Explore', items: [['/', 'Home', 'home'], ['/search', 'Search land', 'search'], ['/map', 'Map', 'map'], ['/reels', 'Reels', 'play'], ['/contact', 'Contact us', 'phone'], ['/roadmap', 'What we do today', 'check']] },
  { title: 'Buying', items: [['/buyer/saved', 'Saved land', 'heart'], ['/buyer/activity', 'My activity', 'list'], ['/buyer/visits', 'My visits', 'pin'], ['/buyer/document-requests', 'My document requests', 'doc'], ['/buyer/payments', 'My payments', 'grid'], ['/buyer/deals', 'My deals', 'check'], ['/buyer/financing', 'Help with a loan', 'grid'], ['/buyer/monitoring', 'Land monitoring', 'map']] },
  { title: 'Selling', items: [['/seller', 'My seller page', 'sell'], ['/seller/listings', 'My land', 'list'], ['/seller/documents', 'My papers', 'doc'], ['/seller/demand', 'Interest in my land', 'heart']] },
  { title: 'Broker work', items: [['/broker', 'My broker page', 'user'], ['/broker/work', 'My work', 'grid'], ['/broker/leads', 'Leads in my area', 'phone'], ['/broker/claims', 'My claims', 'doc'], ['/broker/deals', 'My deals', 'check'], ['/broker/payouts', 'My commission', 'grid'], ['/broker/share', 'Share a plot', 'open']] },
  { title: 'Staff', items: [['/staff', 'Staff home', 'grid'], ['/staff/queue', 'Work queue', 'queue'], ['/admin', 'Operations desk', 'grid'], ['/field/assisted-signup', 'Sign up a person', 'user'], ['/admin/settings/visit-window', 'Settings', 'shield']] },
  { title: 'Account', items: [['/dashboard', 'Dashboard', 'grid'], ['/notifications', 'Messages', 'bell'], ['/account', 'My profile', 'user']] },
]
const here = (ctx: Ctx, to: string) => ctx.page.route === to
/** Which main tab a page belongs to, so the phone always shows where you are. */
const under = (ctx: Ctx, to: string) => here(ctx, to) || (to !== '/' && to !== '/staff' && ctx.page.route.startsWith(`${to}/`)) || (to === '/' && ['/search', '/listings/:id'].includes(ctx.page.route))
export function useTabsBar(ctx: Ctx): Link[] {
  const kind = ctx.user.isGuest ? 'guest' : ctx.user.isStaff ? 'staff' : 'customer'
  return PHONE_TABS[kind].map((x) => ({ to: x.to, label: t(TAB_NAME[x.label]), icon: x.icon, on: under(ctx, x.to), count: x.to === '/account' ? unreadFor(ctx) : 0 }))
}
export function useMenu(ctx: Ctx) {
  const { dark, setDark } = useSession()
  const desks = useTiles({ ctx, rows: [], fields: [] } as unknown as Parameters<typeof useTiles>[0])
  const link = ([to, label, icon]: Item): Link => ({ to, label: t(label), icon, on: here(ctx, to), count: to === '/notifications' ? unreadFor(ctx) : 0 })
  const groups = GROUPS.filter((g) => (ctx.user.isStaff ? g.title !== 'Buying' : g.title !== 'Staff') && !(ctx.user.isGuest && g.title === 'Account'))
    // A guest keeps saved land on this device; the other pages for buyers need a sign-in.
    .map((g) => ({ title: t(g.title), links: g.items.filter(([to]) => mayFollow(to, ctx.user.role) && !(ctx.user.isGuest && g.title === 'Buying' && to !== '/buyer/saved')).map(link) })).filter((g) => g.links.length)
  if (ctx.user.isStaff) groups.splice(-1, 0, { title: t('Desks'), links: desks.map((d) => ({ to: d.to, label: d.label, icon: d.icon as IconName, on: here(ctx, d.to), count: d.count })) })
  return { title: t('Menu'), groups, name: ctx.user.isGuest ? '' : ctx.user.name, dark, toggleDark: () => setDark(!dark), darkLabel: t(dark ? 'Light colours' : 'Dark colours'), signIn: ctx.user.isGuest ? () => nav.go('/login') : null, signOut: ctx.user.isGuest ? null : () => { const o = runHandler('signOut', { values: {}, ctx }); if (o.ok) nav.go(o.to ?? '/') } }
}
