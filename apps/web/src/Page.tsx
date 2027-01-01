import { createElement, useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { t } from '@shared/lib/i18n'
import { makeRenderer } from '@shared/lib/layout'
import { nav } from '@shared/lib/nav'
import { api, matches } from '@shared/store/api'
import { setReturnTo, useSession } from '@shared/store/session'
import { drawnPages, rolesOf, usePage } from '@shared/view/context'
import { unreadFor } from '@shared/view/parts'
import { wordOf } from '@shared/view/text'
import BottomBar from './components/BottomBar'
import EmptyState from './components/EmptyState'
import Icon from './components/Icon'
import SideMenu from './components/SideMenu'
import { components } from './components'
import { layouts } from './layouts'
import { focusHeading, onKey, scrollToTop, setDarkMode, setDocumentTitle } from './lib/dom'

const { renderPage } = makeRenderer<ReactNode>({ h: createElement, pages: drawnPages, layouts, components, api, matches })

/** One page of the site, drawn from its page file, inside the frame that fits it. */
export default function Page({ id }: { id: string }) {
  const { pathname, search } = useLocation()
  const params = { ...Object.fromEntries(new URLSearchParams(search)), ...useParams() } as Record<string, string>
  const { page, ctx, state } = usePage(id, params)
  const { dark } = useSession()
  const [menuAt, setMenuAt] = useState('')
  const menu = menuAt === pathname
  useEffect(() => setDarkMode(dark), [dark])
  useEffect(() => { scrollToTop(); focusHeading(); setMenuAt('') }, [pathname])
  useEffect(() => setDocumentTitle(`${t(page.title)} – ${brand.name}`))
  useEffect(() => (menu ? onKey('Escape', () => setMenuAt('')) : undefined), [menu])
  if (state === 'signIn') {
    setReturnTo(pathname)
    return <Navigate to={/^\/(staff|admin|field)(\/|$)/.test(pathname) ? '/staff/sign-in' : '/login'} replace />
  }
  const alone = page.layout === 'StepLayout'
  const body = state === 'ok' ? renderPage(id, ctx) : (
    <div className="mx-auto max-w-xl pt-s8">
      <h1 tabIndex={-1} className="mb-s4 font-display text-2xl font-extrabold text-content outline-none">{t(state === 'missing' ? 'We cannot find this' : 'This page is not for your account')}</h1>
      <EmptyState icon="shield" title={state === 'missing' ? 'It may have been removed, or it belongs to somebody else.' : 'Ask an Admin if you need it.'} text={state === 'refused' ? t('Open to: {roles}', { roles: rolesOf(page).map(wordOf).join(', ') }) : ''} label="Go back" onPress={() => nav.back(ctx.user.isStaff ? '/staff' : '/')} />
    </div>
  )
  const logo = <Link to={ctx.user.isStaff ? '/staff' : '/'} aria-label={brand.name} className="font-display text-xl font-extrabold"><span aria-hidden="true"><span className="text-logo-blue">{brand.wordmark[0]}</span><span className="text-accent-ink">{brand.wordmark[1]}</span></span></Link>
  const unread = unreadFor(ctx)
  return (
    <div className="app-canvas min-h-screen text-content" data-page={id}>
      <a href="#main" onClick={(e) => { e.preventDefault(); focusHeading() }} className="sr-only focus:not-sr-only focus:absolute focus:left-s4 focus:top-s4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-s3 focus:py-s2 focus:text-on-primary">{t('Go to the content')}</a>
      {alone ? <div className="mx-auto flex max-w-xl items-center px-s4 pt-s4">{logo}</div> : (
        <>
          <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border lg:block"><SideMenu ctx={ctx} /></aside>
          <div className="sticky top-0 z-30 flex items-center gap-s2 border-b border-border/70 bg-surface/95 px-s4 py-s2 lg:hidden">
            {logo}
            <span className="ml-auto" />
            {ctx.user.isGuest ? null : <Link to="/notifications" aria-label={unread ? t('Messages, {n} new', { n: unread }) : t('Messages')} className="relative flex h-11 w-11 items-center justify-center rounded-pill text-content hover:bg-muted"><Icon name="bell" />{unread ? <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-pill bg-danger" /> : null}</Link>}
            <button type="button" aria-label={t('Menu')} aria-expanded={menu} onClick={() => setMenuAt(pathname)} className="flex h-11 w-11 items-center justify-center rounded-pill text-content hover:bg-muted"><Icon name="menu" /></button>
          </div>
          {menu ? <div className="fixed inset-0 z-50 bg-overlay/60 lg:hidden" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setMenuAt('') }}><div className="ml-auto h-full w-72 max-w-[85vw] shadow-pop"><button type="button" onClick={() => setMenuAt('')} aria-label={t('Close')} className="absolute right-s2 top-s2 flex h-11 w-11 items-center justify-center rounded-pill bg-muted text-content"><Icon name="close" /></button><SideMenu ctx={ctx} /></div></div> : null}
        </>
      )}
      <div className={alone ? '' : 'lg:pl-64'}>
        <main id="main" key={`${pathname}:${ctx.user.role}:${ctx.user.id}`} className={`mx-auto min-w-0 max-w-7xl px-s4 pt-s6 sm:px-s6 ${alone ? 'pb-s12' : 'pb-28 lg:pb-s12'}`}>{body}</main>
      </div>
      {alone ? null : <div className="fixed inset-x-0 bottom-0 z-30 lg:hidden"><BottomBar ctx={ctx} /></div>}
    </div>
  )
}
