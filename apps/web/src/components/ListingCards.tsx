import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useListingCards } from '@shared/view/land'
import Button from './Button'
import EmptyState from './EmptyState'
import Icon from './Icon'

export default function ListingCards(p: BlockProps) {
  const v = useListingCards(p)
  return (
    <section className="space-y-s4">
      {v.title || v.count ? <div className="flex flex-wrap items-baseline justify-between gap-s2">{v.title ? <h2 className="font-display text-xl font-bold text-content">{v.title}</h2> : null}<p className="text-sm text-content-subtle">{v.count}</p></div> : null}
      {v.problem ? <p role="alert" className="rounded-md bg-danger-soft p-s3 text-sm font-bold text-danger">{v.problem}</p> : null}
      {v.cards.length ? (
        <ul className="grid gap-s4 sm:grid-cols-2 xl:grid-cols-3">
          {v.cards.map((c) => (
            <li key={c.id} className="relative overflow-hidden rounded-lg border border-border/60 bg-surface-raised shadow-card">
              <Link to={c.to} onClick={(e) => { e.preventDefault(); v.open(c) }} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" data-listing={c.id}>
                <img src={c.photo} alt="" loading="lazy" className={`h-44 w-full object-cover ${c.gone ? 'opacity-50 grayscale' : ''}`} />
                <div className="space-y-s2 p-s4">
                  <p className="font-display text-xl font-extrabold text-content">{c.price}</p>
                  <p className="font-bold text-content">{c.title}</p>
                  <p className="flex items-start gap-s1 text-sm text-content-subtle"><Icon name="pin" className="mt-0.5 h-4 w-4" />{c.place}</p>
                  <p className="text-sm text-content">{c.size} · {c.kind}</p>
                  {c.note ? <p className="text-sm font-bold text-danger">{c.note}</p> : null}
                  <div className="flex flex-wrap gap-s1">{c.badges.map((b, i) => <span key={b} className={`rounded-pill px-s2 py-0.5 text-xs font-bold ${i ? 'bg-muted text-content-subtle' : 'bg-success-soft text-success'}`}>{b}</span>)}</div>
                </div>
              </Link>
              {v.canSave ? <button type="button" aria-pressed={c.saved} aria-label={t(c.saved ? 'Remove from saved' : 'Save this land')} onClick={() => v.toggle(c.id)} className={`absolute right-s3 top-s3 flex h-11 w-11 items-center justify-center rounded-pill bg-surface-raised shadow-card ${c.saved ? 'text-danger' : 'text-content-subtle'}`}><Icon name="heart" filled={c.saved} /></button> : null}
            </li>
          ))}
        </ul>
      ) : <EmptyState title={v.empty.title} text={v.empty.text} />}
      {v.more ? <div className="text-center"><Button tone="secondary" label={t('Show more')} onPress={v.more} /></div> : null}
    </section>
  )
}
