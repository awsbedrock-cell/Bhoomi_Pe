import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { personas } from '@shared/data/persona'
import { signOut, useSession } from '@shared/store/session'
import { db, useRecord } from '@shared/store/store'
import { TERMS_VERSION } from '@shared/data/account'
import { scrollToTop, setDarkMode } from '../../lib/dom'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { ButtonLink, Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { BrandLogo } from '../brand/BrandLogo'
import { TopProgress } from '../ui/TopProgress'
import { PHONE_TABS, TOP_LINKS } from '@shared/config/navigation'
import { NotificationBell } from './NotificationBell'

export type NavItem = { path: string; label: string; group: keyof typeof S.nav.groups; roles: readonly string[] }

const GROUP_ORDER: (keyof typeof S.nav.groups)[] = ['explore', 'buyer', 'seller', 'broker', 'field', 'operations', 'admin']

function Brand() {
  return (
    <Link to="/" className="flex items-center" aria-label={brand.name}>
      <BrandLogo className="h-7 w-auto sm:h-8" />
    </Link>
  )
}

/** Phone tab bar — Buy · Map · Saved · Sell · Profile (staff: Home · Queue · Find · Profile), as in the prototype. */
function PhoneTabs({ kind }: { kind: keyof typeof PHONE_TABS }) {
  return (
    <nav aria-label={S.tabs.label} className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface-raised/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" data-testid="phone-tabs">
      <ul className="mx-auto flex max-w-lg justify-around px-s2 py-s1">
        {PHONE_TABS[kind].map((t) => (
          <li key={t.to}>
            <NavLink to={t.to} end={t.end} className={({ isActive }) => `flex min-w-[3.5rem] flex-col items-center gap-0.5 rounded-md px-s2 py-s1 text-[11px] font-bold ${isActive ? 'bg-accent-soft text-accent-ink' : 'text-content-subtle'}`}>
              <Icon name={t.icon} className="h-5 w-5" />
              {S.tabs[t.label]}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function NavLinks({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  return (
    <nav className="space-y-s4" aria-label={S.app.menu}>
      {GROUP_ORDER.map((g) => {
        const groupItems = items.filter((i) => i.group === g)
        if (!groupItems.length) return null
        return (
          <div key={g}>
            <p className="px-s3 pb-s2 text-xs font-bold uppercase tracking-wide text-content-subtle">{S.nav.groups[g]}</p>
            <ul className="space-y-0.5">
              {groupItems.map((i) => (
                <li key={i.path}>
                  <NavLink
                    to={i.path}
                    end={i.path === '/' || i.path === '/admin' || i.path === '/seller' || i.path === '/broker'}
                    onClick={onNavigate}
                    className={({ isActive }) => `block rounded-pill px-s3 py-s2 text-sm transition-colors ${isActive ? 'bg-primary font-semibold text-on-primary' : 'text-content hover:bg-muted'}`}
                  >
                    {i.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}

/** New terms version: the person accepts it at their next sign-in (User Onboarding PD-025). */
function TermsBanner() {
  const { persona } = useSession()
  const account = useRecord('account', persona.accountId)
  if (!account || account.status !== 'ACTIVE' || !account.termsVersion || account.termsVersion === TERMS_VERSION) return null
  return (
    <div className="border-b border-accent/40 bg-accent-soft px-s4 py-s3 text-sm text-content" role="status" data-testid="terms-banner">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-s3">
        <span>{S.common.termsChanged}</span>
        <ButtonLink to="/terms/updated" size="sm">
          {S.common.acceptTerms}
        </ButtonLink>
      </div>
    </div>
  )
}

export function AppShell({ nav, children }: { nav: NavItem[]; children: ReactNode }) {
  const session = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const items = nav.filter((i) => i.roles.includes(session.persona.role))
  const isStaff = !['GUEST', 'BUYER', 'SELLER', 'BROKER'].includes(session.persona.role)
  const tabKind: keyof typeof PHONE_TABS = session.isGuest ? 'guest' : isStaff ? 'staff' : 'customer'

  useEffect(() => setDarkMode(session.dark), [session.dark])
  useEffect(() => {
    scrollToTop()
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <div className="app-canvas min-h-screen text-content">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-s4 focus:top-s4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-s3 focus:py-s2 focus:text-on-primary">
        {S.app.skipToContent}
      </a>
      <TopProgress />
      <header className="sticky top-0 z-40 border-b border-border/70 bg-surface/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-s3 px-s4 py-s3 sm:px-s6">
          <Brand />
          <span className="hidden rounded-pill border border-primary/30 bg-primary-soft px-s2 py-0.5 text-xs font-bold text-primary-strong sm:inline">{brand.phase}</span>
          <nav className="ml-s6 hidden items-center gap-s1 lg:flex" aria-label={S.nav.groups.explore}>
            {(isStaff ? [] : TOP_LINKS).map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `rounded-pill px-s3 py-s2 text-sm font-bold transition-colors ${isActive ? 'bg-primary-soft text-primary-strong' : 'text-content-subtle hover:text-content'}`}>
                {S.tabs[t.label]}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-s2">
            <button type="button" onClick={() => session.setDark(!session.dark)} className="rounded-pill p-s2 text-content-subtle hover:bg-muted" aria-label={session.dark ? S.app.lightMode : S.app.darkMode} title={session.dark ? S.app.lightMode : S.app.darkMode}>
              <Icon name={session.dark ? 'sun' : 'moon'} />
            </button>
            {session.isGuest ? (
              <ButtonLink to="/login" size="sm" className="hidden sm:inline-flex">
                {S.auth.signIn}
              </ButtonLink>
            ) : (
              <>
                <NotificationBell />
                <Link to="/dashboard" className="flex items-center gap-s2 rounded-pill py-1 pl-1 pr-s3 hover:bg-muted" data-testid="user-chip">
                  <span className="flex h-8 w-8 items-center justify-center rounded-pill bg-primary text-sm font-bold text-on-primary">{session.persona.label.charAt(0)}</span>
                  <span className="hidden max-w-[12rem] truncate text-sm font-semibold text-content xl:inline">{session.persona.label.split(' — ')[0]}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:inline-flex"
                  onClick={() => {
                    signOut()
                    navigate('/')
                  }}
                >
                  {S.auth.signOut}
                </Button>
              </>
            )}
            <button type="button" onClick={() => setMenuOpen(true)} className="flex items-center gap-s2 rounded-pill border border-border bg-surface-raised px-s3 py-1.5 text-sm font-semibold text-content hover:bg-muted" aria-expanded={menuOpen} data-testid="menu-button">
              <Icon name="menu" className="h-4 w-4" />
              <span className="hidden sm:inline">{S.app.menu}</span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-overlay/50" onClick={() => setMenuOpen(false)} role="presentation">
          <aside className="flex h-full w-full max-w-sm flex-col overflow-y-auto bg-surface-raised p-s6 shadow-pop" onClick={(e) => e.stopPropagation()} aria-label={S.app.menu}>
            <div className="mb-s6 flex items-center justify-between">
              <BrandLogo className="h-7 w-auto" />
              <button type="button" onClick={() => setMenuOpen(false)} className="rounded-pill px-s2 py-s1 text-content-subtle hover:bg-muted" aria-label={S.common.close}>
                ✕
              </button>
            </div>
            <NavLinks items={items} onNavigate={() => setMenuOpen(false)} />
            {!session.isGuest ? (
              <button type="button" className="mt-s4 w-full rounded-pill px-s3 py-s2 text-left text-sm text-content hover:bg-muted sm:hidden" onClick={() => { signOut(); navigate('/') }}>
                {S.auth.signOut}
              </button>
            ) : null}
            <div className="mt-auto pt-s8">
              <div className="rounded-lg border border-border p-s3">
                <label htmlFor="persona" className="block text-xs font-semibold text-content-subtle">
                  {S.auth.demoPersona}
                </label>
                <select
                  id="persona"
                  value={session.personaId}
                  onChange={(e) => session.setPersona(e.target.value)}
                  className="mt-s1 w-full rounded-md border border-border bg-surface-raised px-s2 py-s1 text-xs text-content"
                  title={S.app.personaHint}
                  data-testid="persona-select"
                >
                  {personas.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" className="mt-s2 w-full rounded-md px-s3 py-s2 text-left text-xs text-content-subtle hover:bg-muted" onClick={() => db.reset()} title={S.app.resetDataConfirm}>
                {S.app.resetData}
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      <TermsBanner />
      <main id="main" className="mx-auto min-w-0 max-w-7xl px-s4 pb-28 pt-s6 sm:px-s6 lg:pb-s12">
        {children}
      </main>

      <footer className="hidden border-t border-border bg-surface-raised lg:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-s3 px-s4 py-s8 text-xs text-content-subtle sm:px-s6">
          <BrandLogo className="h-6 w-auto" />
          <p>{brand.copyright}</p>
          <Link to="/field-agent/join" className="font-semibold text-primary hover:underline">
            {S.nav.joinField}
          </Link>
          <p>{fill(S.app.footerPrd, { brand: brand.name })}</p>
          <p>
            {S.app.footerSupport}: {brand.supportPhone || brand.supportEmail || S.app.supportPending}
          </p>
        </div>
      </footer>
      <PhoneTabs kind={tabKind} />
    </div>
  )
}
