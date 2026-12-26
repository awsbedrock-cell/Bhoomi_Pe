import type { EntityRecord } from '@shared/lib/entity'
import { metaOf, type EntityKey } from '@shared/store/registry'
import { derived } from '@shared/store/store'
import { display } from '@shared/lib/format'
import { KeyValueList, type KeyValue } from '../ui/KeyValueList'
import { Badge } from '../ui/Badge'
import { S } from '@shared/strings/en'
import { FieldValue } from './FieldValue'
import { fieldLabel } from '@shared/lib/labels'

/** Every visible field of a record plus its rule-derived values. Staff-only fields are hidden from customers. */
export function RecordDetail({ entity, record, staffView }: { entity: EntityKey; record: EntityRecord; staffView: boolean }) {
  const meta = metaOf(entity)
  const items: KeyValue[] = meta.fields
    .filter((f) => staffView || !f.staffOnly)
    .map((f) => ({
      key: f.key,
      label: fieldLabel(entity, f.key),
      value: <FieldValue meta={f} value={record[f.key]} statusField={meta.statusField} />,
      note: f.staffOnly ? <Badge tone="warning">{S.common.staffOnly}</Badge> : undefined,
    }))
  const computed = derived(entity, record)
  const computeRules = meta.rules.filter((r) => r.kind === 'compute')
  const derivedItems: KeyValue[] = computeRules.map((r) => ({
    key: `d-${r.id}`,
    label: r.kind === 'compute' ? r.label : r.id,
    value: display(computed[r.kind === 'compute' ? r.field : ''] as unknown),
    note: <Badge tone="info">{S.common.derived}</Badge>,
  }))
  return (
    <div className="space-y-s6">
      <KeyValueList items={items} />
      {derivedItems.length ? <KeyValueList items={derivedItems} /> : null}
    </div>
  )
}
