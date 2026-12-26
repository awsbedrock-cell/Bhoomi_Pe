import type { ReactNode } from 'react'
import type { EntityRecord } from '@shared/lib/entity'
import { metaOf, type EntityKey } from '@shared/store/registry'
import { derived } from '@shared/store/store'
import { display } from '@shared/lib/format'
import { Table, type Column } from '../ui/Table'
import { EmptyState } from '../ui/EmptyState'
import { S } from '@shared/strings/en'
import { FieldValue } from './FieldValue'
import { fieldLabel } from '@shared/lib/labels'

export type ColumnSpec = string | { key: string; header?: ReactNode; render?: (row: EntityRecord) => ReactNode }

/** Table whose columns are field keys (stored or rule-derived) of the entity mockup. */
export function EntityTable({ entity, rows, columns, onOpen, empty }: { entity: EntityKey; rows: EntityRecord[]; columns: ColumnSpec[]; onOpen?: (row: EntityRecord) => void; empty?: ReactNode }) {
  const meta = metaOf(entity)
  const cols: Column<EntityRecord>[] = columns.map((c) => {
    const spec = typeof c === 'string' ? { key: c } : c
    const fm = meta.fields.find((f) => f.key === spec.key)
    const compute = meta.rules.find((r) => r.kind === 'compute' && r.field === spec.key)
    const header = spec.header ?? (compute && compute.kind === 'compute' ? compute.label : fieldLabel(entity, spec.key))
    const render =
      spec.render ??
      ((row: EntityRecord) =>
        compute ? <span>{display(derived(entity, row)[spec.key])}</span> : <FieldValue meta={fm ?? { key: spec.key, input: 'text' }} value={row[spec.key]} statusField={meta.statusField} />)
    return { key: spec.key, header, render }
  })
  return <Table columns={cols} rows={rows} onRowClick={onOpen} empty={empty ?? <EmptyState title={S.common.noRecords} body={S.common.noRecordsHint} />} />
}
