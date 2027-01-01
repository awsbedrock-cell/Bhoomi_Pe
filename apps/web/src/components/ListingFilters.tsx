import { useState } from 'react'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useListingFilters } from '@shared/view/land'
import Button from './Button'
import Field from './Field'

export default function ListingFilters(p: BlockProps) {
  const f = useListingFilters(p)
  const [more, setMore] = useState(false)
  const v = f.values
  return (
    <form role="search" aria-label={t('Search land')} className="space-y-s3 rounded-lg border border-border/60 bg-surface-raised p-s4 shadow-card" onSubmit={(e) => { e.preventDefault(); f.search() }}>
      <div className="flex flex-col gap-s3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1"><Field field={{ key: 'place', label: t('Village, block or district'), input: 'text', placeholder: t('For example Jatni or Khordha'), required: true }} value={v.place} onChange={(x) => f.set('place', String(x))} /></div>
        <Button icon="search" label={t('Search')} onPress={f.search} name="search" />
      </div>
      {f.hints.length ? <div className="flex flex-wrap gap-s2">{f.hints.map((h) => <button key={h} type="button" onClick={() => f.set('place', h)} className="min-h-[36px] rounded-pill bg-primary-soft px-s3 text-sm font-bold text-primary-strong">{h}</button>)}</div> : null}
      {f.compact ? null : (
        <>
          <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="min-h-[44px] text-sm font-bold text-primary-strong underline sm:hidden">{t(more ? 'Fewer choices' : 'Type, size and price')}</button>
          <div className={`${more ? 'grid' : 'hidden'} gap-s3 sm:grid sm:grid-cols-2 lg:grid-cols-5`}>
            <Field field={{ key: 'type', label: t('Land type'), input: 'select', options: f.types.slice(1), required: true }} value={v.type} onChange={(x) => f.set('type', String(x))} />
            <Field field={{ key: 'size', label: t('Size'), input: 'select', options: f.sizes.slice(1), required: true }} value={v.size} onChange={(x) => f.set('size', String(x))} />
            <Field field={{ key: 'min', label: t('Price from'), input: 'money', required: true }} value={v.min} error={f.errors.min} onChange={(x) => f.set('min', String(x))} />
            <Field field={{ key: 'max', label: t('Price up to'), input: 'money', required: true }} value={v.max} error={f.errors.max} onChange={(x) => f.set('max', String(x))} />
            <Field field={{ key: 'sort', label: t('Order'), input: 'select', options: f.sorts, required: true }} value={v.sort} onChange={(x) => f.set('sort', String(x) || 'new')} />
          </div>
        </>
      )}
      {f.dirty ? <div className="flex flex-wrap items-center gap-s4 text-sm"><span className="font-bold text-content">{t('{count} verified listings', { count: f.count })}</span><button type="button" onClick={f.clear} className="min-h-[44px] font-bold text-primary-strong underline">{t('Clear all')}</button></div> : null}
    </form>
  )
}
