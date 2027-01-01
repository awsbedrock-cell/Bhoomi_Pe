import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useMatches } from '@shared/view/parts'
import Badge from './Badge'
import Button from './Button'
import Card from './Card'
import EmptyState from './EmptyState'
import Field from './Field'

export default function MatchList(p: BlockProps) {
  const m = useMatches(p)
  return (
    <div className="space-y-s4">
      {m.options.length ? <Card><Field field={{ key: 'buyer', label: t('Which buyer?'), input: 'select', options: m.options, required: true }} value={m.picked} onChange={(v) => m.pick(String(v))} /><dl className="mt-s4 grid grid-cols-2 gap-s3 sm:grid-cols-5">{m.wish.map((w) => <div key={w.label}><dt className="text-sm text-content-subtle">{w.label}</dt><dd className="font-bold text-content">{w.value}</dd></div>)}</dl></Card> : null}
      {m.message ? <p role="status" className="rounded-md bg-info-soft p-s3 text-content">{m.message}</p> : null}
      {m.items.length ? <ul className="space-y-s3">{m.items.map(({ card, marked, why, mark }) => <li key={card.id} className="flex flex-wrap items-center gap-s3 rounded-lg border border-border/60 bg-surface-raised p-s3 shadow-card"><img src={card.photo} alt="" className="h-20 w-24 rounded-md object-cover" /><div className="min-w-0 flex-1"><Link to={card.to} className="font-bold text-primary-strong underline">{card.title}</Link><p className="text-sm text-content">{card.price} · {card.size}</p><p className="text-sm text-content-subtle">{t('Fits: {why}', { why })}</p></div>{marked ? <Badge tone="success" text={t('Marked')} /> : <Button tone="secondary" label={t('Mark as a match')} onPress={mark} />}</li>)}</ul> : <EmptyState title="No match yet" text={m.empty} />}
    </div>
  )
}
