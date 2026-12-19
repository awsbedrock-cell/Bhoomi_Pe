import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { brand } from '../../config/brand'
import { personas } from '../../data/persona'
import { signOut, useSession } from '../../store/session'
import { db, useRecord } from '../../store/store'
import { TERMS_VERSION } from '../../data/account'
import { acceptTerms } from '../../store/workflows'
import { scrollToTop, setDarkMode } from '../../lib/dom'
import { fill } from '../../lib/format'
import { S } from '../../strings/en'
import { ButtonLink, Button } from '../ui/Button'
import { NotificationBell } from './NotificationBell'

export type NavItem = { path: string; label: string; group: keyof typeof S.nav.groups; roles: readonly string[] }

const GROUP_ORDER: (keyof typeof S.nav.groups)[] = ['explore', 'buyer', 'seller', 'broker', 'field', 'operations', 'admin']

function Brand() {
  const [broken, setBroken] = useState(false)
  return (
    <Link to="/" className="flex items-center gap-s3 text-on-ink">
      {broken ? (
        <span className="flex h-9 w-9 items-center justify-center rounded-pill bg-accent text-xs font-bold text-on-accent">{brand.mark}</span>
      ) : (
        <img src={brand.logoSrc} alt={brand.logoAlt} className="h-9 w-9 rounded-pill bg-on-ink object-contain p-1" onError={() => setBroken(true)} />
      )}
      <span className="hidden font-display text-2xl font-medium tracking-tight sm:inline">{brand.name}</span>
    </Link>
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
            <p className="px-s3 pb-s2 font-display text-sm italic text-accent">{S.nav.groups[g]}</p>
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

/** Links shown in the top bar (right side); everything else lives in the menu drawer. */
const TOP_PATHS = ['/', '/search', '/roadmap', '/dashboard']

/** New terms version: the person accepts it at their next sign-in (User Onboarding PD-025). */
function TermsBanner() {
  const { persona, actor } = useSession()
  const account = useRecord('account', persona.accountId)
  if (!account || account.status !== 'ACTIVE' || !account.termsVersion || account.termsVersion === TERMS_VERSION) return null
  return (
    <div className="border-b border-accent/40 bg-accent-soft px-s4 py-s3 text-sm text-content" role="status" data-testid="terms-banner">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-s3">
        <span>{S.common.termsChanged}</span>
        <Button size="sm" onClick={() => acceptTerms(account.id, actor)}>
          {S.common.acceptTerms}
        </Button>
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
  const top = items.filter((i) => TOP_PATHS.includes(i.path))
  const fullBleed = location.pathname === '/'
  const account = useRecord('account', session.persona.accountId)
  const showTerms = !!account && account.status === 'ACTIVE' && !!account.termsVersion && account.termsVersion !== TERMS_VERSION
  const overlayHeader = fullBleed && !showTerms

  useEffect(() => setDarkMode(session.dark), [session.dark])
  useEffect(() => {
    scrollToTop()
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-surface text-content">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-s4 focus:top-s4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-s3 focus:py-s2 focus:text-on-primary">
        {S.app.skipToContent}
      </a>
      <TermsBanner />
      <header className={`${overlayHeader ? 'absolute inset-x-0 top-0 bg-gradient-to-b from-overlay/70 to-transparent' : 'sticky top-0 border-b border-accent/30 bg-ink'} z-40 text-on-ink`}>
        <div className="mx-auto flex max-w-7xl items-center gap-s4 px-s4 py-s4 sm:px-s6">
          <Brand />
          <span className="hidden rounded-pill border border-accent/60 px-s2 py-0.5 text-xs font-medium text-accent sm:inline">{brand.phase}</span>
          <nav className="ml-auto hidden items-center gap-s1 lg:flex" aria-label={S.nav.groups.explore}>
            {top.map((i) => (
              <NavLink
                key={i.path}
                to={i.path}
                end={i.path === '/'}
                className={({ isActive }) => `rounded-pill px-s3 py-s2 text-sm font-medium transition-colors ${isActive ? 'text-accent' : 'text-on-ink/90 hover:text-accent'}`}
              >
                {i.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-s2 lg:ml-s4">
            <button type="button" onClick={() => session.setDark(!session.dark)} className="rounded-pill px-s2 py-s1 text-sm text-on-ink/80 hover:bg-on-ink/10" aria-label={session.dark ? S.app.lightMode : S.app.darkMode} title={session.dark ? S.app.lightMode : S.app.darkMode}>
              {session.dark ? '☀' : '☾'}
            </button>
            {session.isGuest ? (
              <ButtonLink to="/login" variant="gold" size="sm">
                {S.auth.signIn}
              </ButtonLink>
            ) : (
              <>
                <NotificationBell />
                <Link to="/dashboard" className="flex items-center gap-s2 rounded-pill py-1 pl-1 pr-s3 hover:bg-on-ink/10" data-testid="user-chip">
                  <span className="flex h-8 w-8 items-center justify-center rounded-pill bg-accent font-display text-sm text-on-accent">{session.persona.label.charAt(0)}</span>
                  <span className="hidden max-w-[12rem] truncate text-sm xl:inline">{session.persona.label.split(' — ')[0]}</span>
                </Link>
                <Button
                  variant="glass"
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
            <button type="button" onClick={() => setMenuOpen(true)} className="flex items-center gap-s2 rounded-pill border border-on-ink/30 px-s3 py-1.5 text-sm text-on-ink hover:bg-on-ink/10" aria-expanded={menuOpen} data-testid="menu-button">
              <span aria-hidden="true">☰</span>
              <span className="hidden sm:inline">{S.app.menu}</span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-overlay/50" onClick={() => setMenuOpen(false)} role="presentation">
          <aside className="flex h-full w-full max-w-sm flex-col overflow-y-auto bg-surface-raised p-s6 shadow-pop" onClick={(e) => e.stopPropagation()} aria-label={S.app.menu}>
            <div className="mb-s6 flex items-center justify-between">
              <p className="font-display text-2xl text-content">{brand.name}</p>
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

      <main id="main" className={fullBleed ? '' : 'mx-auto min-w-0 max-w-7xl px-s4 py-s8 sm:px-s6'}>
        {children}
      </main>

      <footer className="border-t border-accent/30 bg-ink text-on-ink">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-s3 px-s4 py-s8 text-xs text-on-ink/70 sm:px-s6">
          <p className="font-display text-lg text-on-ink">{brand.name}</p>
          <p>{brand.copyright}</p>
          <Link to="/join-field-team" className="text-accent hover:underline">
            {S.nav.joinField}
          </Link>
          <p>{fill(S.app.footerPrd, { brand: brand.name })}</p>
          <p>
            {S.app.footerSupport}: {brand.supportPhone || brand.supportEmail || S.app.supportPending}
          </p>
        </div>
      </footer>
    </div>
  )
}
