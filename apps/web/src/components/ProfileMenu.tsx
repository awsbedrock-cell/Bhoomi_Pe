import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useProfileMenu } from '@shared/view/parts'
import Button from './Button'
import Card from './Card'
import Icon from './Icon'
import LanguageChoice from './LanguageChoice'

export default function ProfileMenu(p: BlockProps) {
  const m = useProfileMenu(p)
  return (
    <Card>
      <div className="space-y-s4">
        <div className="flex items-center gap-s3"><span className="flex h-14 w-14 items-center justify-center rounded-pill bg-primary font-display text-2xl font-bold text-on-primary" aria-hidden="true">{m.name.charAt(0)}</span><div><p className="font-display text-xl font-bold text-content">{m.name}</p><p className="text-sm text-content-subtle">{[m.number, m.role].filter(Boolean).join(' · ')}</p></div></div>
        <div className="flex flex-wrap items-center gap-s3"><LanguageChoice onPick={m.setLanguage} /><button type="button" onClick={m.toggleDark} className="flex min-h-[44px] items-center gap-s2 text-sm font-bold text-content"><Icon name={m.dark ? 'sun' : 'moon'} />{t(m.dark ? 'Light colours' : 'Dark colours')}</button></div>
        {m.links.length ? <ul className="divide-y divide-border border-y border-border">{m.links.map((l) => <li key={l.to}><Link to={l.to} className="flex min-h-[52px] items-center gap-s3 font-medium text-content"><Icon name={l.icon} className="h-5 w-5 text-content-subtle" /><span className="flex-1">{l.label}</span><Icon name="forward" className="h-5 w-5 text-content-subtle" /></Link></li>)}</ul> : null}
        <div className="flex flex-wrap gap-s3">
          {m.change ? <Button tone="secondary" label={t('Continue as somebody else')} onPress={m.change} /> : null}
          {m.add.map((a) => <Button key={a.label} tone="secondary" label={a.label} onPress={a.run} />)}
          <Button tone="danger" label={t('Log out')} onPress={m.signOut} name="sign-out" />
        </div>
      </div>
    </Card>
  )
}
