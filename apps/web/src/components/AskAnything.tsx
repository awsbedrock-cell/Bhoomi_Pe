import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useAsk } from '@shared/view/parts'
import Badge from './Badge'
import Button from './Button'
import Card from './Card'
import Field from './Field'
import Icon from './Icon'

export default function AskAnything(p: BlockProps) {
  const a = useAsk(p)
  const pill = 'inline-flex min-h-[40px] items-center gap-s2 rounded-pill px-s3 text-sm font-bold'
  return (
    <Card>
      <form role="search" className="space-y-s3" onSubmit={(e) => { e.preventDefault(); a.ask() }}>
        <div className="flex flex-col gap-s3 sm:flex-row sm:items-end"><div className="flex-1"><Field field={{ key: 'question', label: t('What are you looking for?'), input: 'text', required: true }} value={a.q} onChange={(v) => a.setQ(String(v))} /></div><Button icon="search" label={t('Find')} onPress={a.ask} name="find" /></div>
        <div className="flex flex-wrap gap-s2">{a.examples.map((e) => <button key={e.label} type="button" onClick={e.run} className={`${pill} bg-muted text-content`}>{e.label}</button>)}</div>
        <p className="text-sm text-content-subtle">{a.note}</p>
      </form>
      {a.count ? (
        <div className="mt-s4 space-y-s3 border-t border-border pt-s4" role="status">
          <div className="flex flex-wrap items-center gap-s2"><b className="text-content">{a.kind} · {a.count}</b>{a.chips.map((c) => <button key={c.label} type="button" onClick={c.remove} aria-label={t('Remove {what}', { what: c.label })} className={`${pill} bg-primary-soft text-primary-strong`}>{c.label}<Icon name="close" className="h-4 w-4" /></button>)}</div>
          <ul className="divide-y divide-border">{a.items.map((i) => <li key={i.id} className="flex flex-wrap items-center gap-s2 py-s3">{i.to ? <Link to={i.to} className="font-bold text-primary-strong underline">{i.title}</Link> : <span className="font-bold text-content">{i.title}</span>}{i.status ? <Badge {...i.status} /> : null}</li>)}</ul>
        </div>
      ) : null}
    </Card>
  )
}
