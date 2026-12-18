import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { brand } from '../../config/brand'
import { personas } from '../../data/persona'
import { signOut, useSession } from '../../store/session'
import { db } from '../../store/store'
import { scrollToTop, setDarkMode } from '../../lib/dom'
import { fill } from '../../lib/format'
import { S } from '../../strings/en'
import { ButtonLink, Button } from '../ui/Button'

export type NavItem = { path: string; label: string; group: keyof typeof S.nav.groups; roles: readonly string[] }

const GROUP_ORDER: (keyof typeof S.nav.groups)[] = ['explore', 'buyer', 'seller', 'broker', 'operations', 'admin']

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

export function AppShell({ nav, children }: { nav: NavItem[]; children: ReactNode }) {
  const session = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const items = nav.filter((i) => i.roles.includes(session.persona.role))

  useEffect(() => setDarkMode(session.dark), [session.dark])
  useEffect(() => scrollToTop(), [location.pathname])

  return (
    <div className="min-h-screen bg-surface text-content">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-s4 focus:top-s4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-s3 focus:py-s2 focus:text-on-primary">
        {S.app.skipToContent}
      </a>
      <header className="sticky top-0 z-40 border-b border-accent/30 bg-ink text-on-ink">
        <div className="mx-auto flex max-w-7xl items-center gap-s3 px-s4 py-s3">
          <button type="button" className="rounded-md px-s2 py-s1 text-on-ink/80 hover:bg-on-ink/10 lg:hidden" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-label={S.app.menu}>
            ☰
          </button>
          <Brand />
          <span className="hidden rounded-pill border border-accent/60 px-s2 py-0.5 text-xs font-medium text-accent sm:inline">{brand.phase}</span>
          <div className="ml-auto flex items-center gap-s3">
            <button type="button" onClick={() => session.setDark(!session.dark)} className="rounded-pill px-s2 py-s1 text-sm text-on-ink/80 hover:bg-on-ink/10" aria-label={session.dark ? S.app.lightMode : S.app.darkMode} title={session.dark ? S.app.lightMode : S.app.darkMode}>
              {session.dark ? '☀' : '☾'}
            </button>
            {session.isGuest ? (
              <ButtonLink to="/login" variant="gold" size="sm">
                {S.auth.signIn}
              </ButtonLink>
            ) : (
              <>
                <Link to="/dashboard" className="flex items-center gap-s2 rounded-pill py-1 pl-1 pr-s3 hover:bg-on-ink/10" data-testid="user-chip">
                  <span className="flex h-8 w-8 items-center justify-center rounded-pill bg-accent font-display text-sm text-on-accent">{session.persona.label.charAt(0)}</span>
                  <span className="hidden max-w-[14rem] truncate text-sm md:inline">{session.persona.label.split(' — ')[0]}</span>
                </Link>
                <Button
                  variant="glass"
                  size="sm"
                  onClick={() => {
                    signOut()
                    navigate('/')
                  }}
                >
                  {S.auth.signOut}
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-s6 px-s4">
        <aside className={`${menuOpen ? 'fixed inset-0 top-[57px] z-30 block overflow-y-auto bg-surface-raised p-s4' : 'hidden'} w-full shrink-0 lg:sticky lg:top-[73px] lg:block lg:h-[calc(100vh-90px)] lg:w-60 lg:overflow-y-auto lg:bg-transparent lg:p-0 lg:py-s6`}>
          <NavLinks items={items} onNavigate={() => setMenuOpen(false)} />
          <div className="mt-s8 rounded-lg border border-border bg-surface-raised p-s3">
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
          <button
            type="button"
            className="mt-s2 w-full rounded-md px-s3 py-s2 text-left text-xs text-content-subtle hover:bg-muted"
            onClick={() => {
              db.reset()
            }}
            title={S.app.resetDataConfirm}
          >
            {S.app.resetData}
          </button>
        </aside>
        <main id="main" className="min-w-0 flex-1 py-s6">
          {children}
        </main>
      </div>

      <footer className="border-t border-accent/30 bg-ink text-on-ink">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-s3 px-s4 py-s8 text-xs text-on-ink/70">
          <p className="font-display text-lg text-on-ink">{brand.name}</p>
          <p>{brand.copyright}</p>
          <p>{fill(S.app.footerPrd, { brand: brand.name })}</p>
          <p>
            {S.app.footerSupport}: {brand.supportPhone || brand.supportEmail || S.app.supportPending}
          </p>
        </div>
      </footer>
    </div>
  )
}
