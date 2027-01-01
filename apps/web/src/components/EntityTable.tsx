import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useTable } from '@shared/view/records'
import Badge from './Badge'
import Button from './Button'
import EmptyState from './EmptyState'
import Modal from './Modal'

const BOX = 'min-h-[44px] rounded-pill border border-border bg-surface-raised px-s4 text-sm text-content focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'
/** A table on wide screens, cards on narrow ones; the same rows, search, filters and buttons. */
export default function EntityTable(p: BlockProps) {
  const v = useTable(p)
  const buttons = (l: (typeof v.lines)[number]) => v.rowSteps(l).map((s) => <button key={s.key} type="button" data-step={s.key} onClick={() => v.actions.start(s)} className={`min-h-[40px] rounded-pill border px-s3 text-sm font-bold ${s.tone === 'danger' ? 'border-danger text-danger' : 'border-primary text-primary-strong'}`}>{s.label}</button>)
  const tags = (l: (typeof v.lines)[number]) => <>{l.status ? <Badge {...l.status} /> : null}{l.flags.map((f) => <Badge key={f} text={f} tone="warning" />)}</>
  return (
    <section className="space-y-s3">
      <div className="flex flex-wrap items-center gap-s3">
        {v.title ? <h2 className="font-display text-lg font-bold text-content">{v.title}</h2> : null}
        {v.searchable ? <input type="search" value={v.search} onChange={(e) => v.setSearch(e.target.value)} placeholder={t('Search this list')} aria-label={t('Search this list')} className={`${BOX} min-w-0 flex-1 sm:max-w-xs`} /> : null}
        {v.filters.map((f) => <select key={f.key} value={f.value} onChange={(e) => f.set(e.target.value)} aria-label={f.label} className={`${BOX} max-w-full`}><option value="">{f.label}: {t('all')}</option>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>)}
        {v.flags.map((f) => <button key={f.label} type="button" aria-pressed={f.on} onClick={f.toggle} className={`min-h-[44px] rounded-pill border px-s4 text-sm font-bold ${f.on ? 'border-primary bg-primary text-on-primary' : 'border-border text-content'}`}>{f.label} ({f.count})</button>)}
        <div className="ml-auto"><Button steps={v.create} /></div>
      </div>
      {v.actions.message ? <p role="status" className="rounded-md bg-success-soft p-s3 text-sm font-medium text-success">{v.actions.message}</p> : null}
      {!v.actions.open && v.actions.problems.length ? <p role="alert" className="rounded-md bg-danger-soft p-s3 text-sm text-danger">{v.actions.problems.join(' ')}</p> : null}
      {v.lines.length ? (
        <>
          <p className="text-sm text-content-subtle">{t('{n} in this list', { n: v.total })}</p>
          <ul className="space-y-s3 lg:hidden">
            {v.lines.map((l) => (
              <li key={l.id} className="space-y-s2 rounded-lg border border-border/60 bg-surface-raised p-s4 shadow-card">
                <div className="flex flex-wrap items-center gap-s2">{l.to ? <Link to={l.to} className="min-w-0 break-words font-bold text-primary-strong underline">{l.title}</Link> : <p className="min-w-0 break-words font-bold text-content">{l.title}</p>}{tags(l)}</div>
                <dl className="grid grid-cols-2 gap-s2 text-sm">{l.cells.filter((c) => c.value !== '—' && c.value !== l.title).slice(0, 6).map((c) => <div key={c.key} className="min-w-0"><dt className="text-content-subtle">{c.label}</dt><dd className="break-words text-content">{c.value}</dd></div>)}</dl>
                <div className="flex flex-wrap gap-s2">{buttons(l)}</div>
              </li>
            ))}
          </ul>
          <div className="relative hidden overflow-x-auto rounded-lg border border-border/60 bg-surface-raised shadow-card lg:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-content-subtle"><tr><th scope="col" className="px-s4 py-s3 font-bold">{t('Name')}</th>{v.columns.slice(0, 7).map((c) => <th key={c.key} scope="col" className="px-s3 py-s3 font-bold">{c.label}</th>)}<th scope="col" className="px-s3 py-s3 font-bold">{t('State')}</th></tr></thead>
              <tbody className="divide-y divide-border">
                {v.lines.map((l) => (
                  <tr key={l.id} className="align-top hover:bg-muted/50">
                    <th scope="row" className="max-w-xs px-s4 py-s3 font-bold">{l.to ? <Link to={l.to} className="text-primary-strong underline">{l.title}</Link> : <span className="text-content">{l.title}</span>}</th>
                    {l.cells.slice(0, 7).map((c) => <td key={c.key} className="max-w-[16rem] break-words px-s3 py-s3 text-content">{c.value}</td>)}
                    <td className="px-s3 py-s3"><div className="flex flex-wrap gap-s1">{tags(l)}{buttons(l)}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {v.more ? <div className="text-center"><Button tone="secondary" label={t('Show more')} onPress={v.more} /></div> : null}
        </>
      ) : <EmptyState title={v.empty.title} text={v.empty.text} label={v.empty.action?.label} to={v.empty.action?.to} icon="list" />}
      <Modal steps={v.actions} />
    </section>
  )
}
