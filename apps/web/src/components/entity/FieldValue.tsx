import type { FieldMeta } from '@shared/lib/entity'
import { display, inr, date, dateTime } from '@shared/lib/format'
import { StatusBadge } from '../ui/Badge'
import { refTitle } from '@shared/lib/labels'

/** Renders one stored field value according to its field meta. */
export function FieldValue({ meta, value, statusField }: { meta?: FieldMeta; value: unknown; statusField?: string }) {
  if (meta && meta.key === statusField) return <StatusBadge value={value} />
  if (meta?.ref && Array.isArray(value)) return <span>{value.length ? value.map((v) => refTitle(meta.ref!, v)).join(', ') : '—'}</span>
  if (meta?.ref) return <span>{refTitle(meta.ref, value)}</span>
  if (meta?.input === 'money' && value != null && value !== '') return <span>{inr(value)}</span>
  if (meta?.input === 'date' && value) return <span>{date(value)}</span>
  if (meta?.input === 'datetime' && value) return <span>{dateTime(value)}</span>
  return <span>{display(value)}</span>
}
