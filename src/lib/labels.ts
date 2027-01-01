/** Label helpers for entity-driven screens (no JSX — safe to import anywhere). */
import { display, humanize } from './format'
import { db } from '../store/store'
import { metaOf, type EntityKey } from '../store/registry'

/** Field label — spec label first (data layer), humanized key as fallback. */
export function fieldLabel(entityKey: string, field: string): string {
  return metaOf(entityKey).spec[field]?.label ?? humanize(field)
}

/** Title of a referenced record, resolving one more hop when the title is itself a reference. */
export function refTitle(entityKey: string, id: unknown): string {
  if (!id) return '—'
  const meta = metaOf(entityKey)
  const rec = db.get(entityKey as EntityKey, String(id))
  // "Who did it" is an account in the plan; staff are known by their employee record.
  if (!rec && entityKey === 'account' && db.get('employee', String(id))) return refTitle('employee', id)
  if (!rec) return String(id)
  const raw = rec[meta.titleField]
  const fm = meta.fields.find((f) => f.key === meta.titleField)
  if (fm?.input === 'ref' && fm.ref) return refTitle(fm.ref, raw)
  const t = display(raw)
  return t === '—' ? rec.id : t
}
