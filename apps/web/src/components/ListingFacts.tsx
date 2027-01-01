import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useFacts } from '@shared/view/land'
import Card from './Card'
import Icon from './Icon'

export default function ListingFacts(p: BlockProps) {
  const f = useFacts(p)
  if (!f) return null
  return (
    <Card>
      <p className="font-display text-3xl font-extrabold text-content">{f.price}</p>
      <p className="text-lg font-bold text-content">{f.size}</p>
      <p className="mt-s1 flex items-start gap-s1 text-content-subtle"><Icon name="pin" className="mt-0.5 h-5 w-5" />{f.place}</p>
      <p className="mt-s2 text-sm font-bold text-success">{f.verified}{f.code ? <span className="font-normal text-content-subtle"> · {f.code}</span> : null}</p>
      {f.compact ? null : (
        <div className="mt-s4 space-y-s4 border-t border-border pt-s4">
          <dl className="grid grid-cols-2 gap-s3 lg:grid-cols-3">{f.facts.map((x) => <div key={x.label}><dt className="text-sm text-content-subtle">{x.label}</dt><dd className="font-bold text-content">{x.value}</dd></div>)}</dl>
          {f.text ? <p className="text-content">{f.text}</p> : null}
          <div><h2 className="mb-s2 font-bold text-content">{t('What we checked')}</h2><ul className="space-y-s1">{f.checks.map((c) => <li key={c.text} className={`flex items-center gap-s2 text-sm ${c.ok ? 'text-content' : 'text-content-subtle'}`}><Icon name={c.ok ? 'check' : 'close'} className={`h-4 w-4 ${c.ok ? 'text-success' : 'text-content-subtle'}`} />{c.text}</li>)}</ul></div>
          <p className="rounded-md bg-muted p-s3 text-sm text-content-subtle">{f.caution}</p>
        </div>
      )}
    </Card>
  )
}
