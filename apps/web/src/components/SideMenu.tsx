import { Link } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { t } from '@shared/lib/i18n'
import { useMenu } from '@shared/view/menu'
import type { Ctx } from '@shared/view/types'
import Button from './Button'
import Icon from './Icon'
import LanguageChoice from './LanguageChoice'

/** Everything a person may open, with language, colours and log out. */
export default function SideMenu({ ctx }: { ctx: Ctx }) {
  const m = useMenu(ctx)
  return (
    <div className="flex h-full flex-col bg-surface-raised">
      <Link to={ctx.user.isStaff ? '/staff' : '/'} className="flex items-center gap-s2 px-s4 py-s4 font-display text-2xl font-extrabold" aria-label={brand.name}>
        <span aria-hidden="true"><span className="text-logo-blue">{brand.wordmark[0]}</span><span className="text-accent-ink">{brand.wordmark[1]}</span></span>
      </Link>
      <nav aria-label={m.title} className="flex-1 space-y-s4 overflow-y-auto px-s2 pb-s4">
        {m.groups.map((g) => (
          <div key={g.title}>
            <p className="px-s3 pb-s1 text-xs font-bold text-content-subtle">{g.title}</p>
            <ul>
              {g.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} aria-current={l.on ? 'page' : undefined} className={`flex min-h-[40px] items-center gap-s3 rounded-md px-s3 text-sm font-medium ${l.on ? 'bg-primary text-on-primary' : 'text-content hover:bg-muted'}`}>
                    <Icon name={l.icon} className="h-4 w-4" />
                    <span className="flex-1">{l.label}</span>
                    {l.count ? <span className={`rounded-pill px-s2 text-xs font-bold ${l.on ? 'bg-on-primary text-primary' : 'bg-accent-soft text-accent-ink'}`}>{l.count}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="space-y-s2 border-t border-border p-s4">
        {m.name ? <p className="truncate text-sm font-bold text-content">{m.name}</p> : null}
        <LanguageChoice />
        <div className="flex flex-wrap gap-s2">
          <button type="button" onClick={m.toggleDark} className="flex min-h-[44px] items-center gap-s2 rounded-pill px-s2 text-sm font-medium text-content-subtle hover:bg-muted"><Icon name={m.dark ? 'sun' : 'moon'} className="h-4 w-4" />{m.darkLabel}</button>
          {m.signOut ? <button type="button" onClick={m.signOut} className="flex min-h-[44px] items-center gap-s2 rounded-pill px-s2 text-sm font-bold text-danger hover:bg-danger-soft">{t('Log out')}</button> : null}
        </div>
        {m.signIn ? <Button wide label={t('Sign in')} onPress={m.signIn} /> : null}
      </div>
    </div>
  )
}
