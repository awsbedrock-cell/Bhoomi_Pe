import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useDeck } from '@shared/view/land'
import Button from './Button'
import EmptyState from './EmptyState'

/** One plot at a time: save it or go to the next. On wide screens it sits beside the list. */
export default function ListingDeck(p: BlockProps) {
  const d = useDeck(p)
  if (!d.card) return d.empty ? null : <EmptyState title="You have seen all of them" label="Start again" onPress={d.restart} />
  return (
    <section aria-label={t('One by one')} className="mx-auto max-w-md space-y-s3 sm:hidden">
      <div className="relative pb-s2">
        {d.behind ? <img src={d.behind} alt="" className="absolute inset-x-s3 bottom-0 top-s4 h-full w-[calc(100%-1.5rem)] rounded-lg object-cover opacity-40" /> : null}
        <button type="button" onClick={d.open} className="relative block w-full overflow-hidden rounded-lg bg-surface-raised text-left shadow-pop">
          <img src={d.card.photo} alt="" className="h-64 w-full object-cover" />
          <span className="block space-y-s1 p-s4"><span className="block font-display text-2xl font-extrabold text-content">{d.card.price}</span><span className="block font-bold text-content">{d.card.title}</span><span className="block text-sm text-content-subtle">{d.card.place} · {d.card.size}</span></span>
        </button>
      </div>
      <div className="grid grid-cols-2 gap-s3"><Button tone="secondary" icon="forward" label={t('Next')} onPress={d.skip} /><Button icon="heart" label={t('Save')} onPress={d.save} /></div>
      <p className="text-center text-sm text-content-subtle">{t('{n} more to see', { n: d.left - 1 })}</p>
    </section>
  )
}
