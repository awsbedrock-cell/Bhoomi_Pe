import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useDemand } from '@shared/view/parts'
import Button from './Button'
import Card from './Card'
import EmptyState from './EmptyState'
import Field from './Field'

export default function DemandTrend(p: BlockProps) {
  const d = useDemand(p)
  if (!d.trend) return <EmptyState title="No interest to show yet" text={d.empty} icon="heart" />
  const top = Math.max(d.trend.before, d.trend.now, 1)
  return (
    <Card title={d.title}>
      <div className="space-y-s4">
        {d.options.length > 1 ? <Field field={{ key: 'listing', label: t('Which land?'), input: 'select', options: d.options, required: true }} value={d.picked} onChange={(v) => d.pick(String(v))} /> : null}
        <dl className="grid gap-s3 sm:grid-cols-3">{d.counts.map((c) => <div key={c.label} className="rounded-md bg-muted p-s3"><dt className="text-sm text-content-subtle">{c.label}</dt><dd><span className="font-display text-2xl font-extrabold text-content">{c.total}</span><span className="block text-sm text-content">{t('{n} this week', { n: c.week })}</span>{c.band ? <span className="block text-sm text-content-subtle">{c.band}</span> : null}</dd></div>)}</dl>
        <div><p className="font-bold text-content">{d.trend.text}</p>{[[t('Week before'), d.trend.before, 'bg-neutral'], [t('This week'), d.trend.now, 'bg-primary']].map(([label, n, look]) => <div key={String(label)} className="mt-s2 flex items-center gap-s3 text-sm"><span className="w-28 text-content-subtle">{label}</span><span className="h-4 flex-1 rounded-sm bg-muted"><span className={`block h-4 rounded-sm ${look}`} style={{ width: `${(Number(n) / top) * 100}%` }} /></span><span className="w-8 text-right font-bold text-content">{n}</span></div>)}</div>
        <p className="text-sm text-content-subtle">{d.peers}</p>
        {d.nudge ? <div className="space-y-s3 rounded-md bg-accent-soft p-s3"><p className="text-content">{d.nudge}</p><Button steps={d.actions} /></div> : null}
        {d.ready ? <p className="rounded-md bg-info-soft p-s3 text-sm text-content">{d.ready}</p> : null}
        <p className="text-xs text-content-subtle">{d.fresh}</p>
      </div>
    </Card>
  )
}
