import { useMemo, useState, type ReactNode } from 'react'
import type { EntityRecord } from '@shared/lib/entity'
import { useNavigate } from 'react-router-dom'
import { useLoaded, useRows, type Actor, type WriteResult } from '@shared/store/store'
import { metaOf, type EntityKey } from '@shared/store/registry'
import { fill, humanize } from '@shared/lib/format'
import { Tabs } from '../ui/Tabs'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { TableSkeleton } from '../ui/Loader'
import { S } from '@shared/strings/en'
import { EntityTable, type ColumnSpec } from './EntityTable'
import { EntityForm } from './EntityForm'
import { RecordModal } from './RecordModal'

type Props = {
  entity: EntityKey
  actor: Actor
  staffView: boolean
  columns: ColumnSpec[]
  filter?: (row: EntityRecord) => boolean
  /** Show status tabs built from the lifecycle values present in the rows. */
  statusTabs?: boolean
  canCreate?: boolean
  canEdit?: boolean
  canDelete?: boolean
  createFixed?: Record<string, unknown>
  createFields?: readonly string[]
  editFields?: readonly string[]
  createLabel?: ReactNode
  toolbar?: ReactNode
  /** Create through a workflow (duplicate checks, linked records) instead of a plain create. */
  createWith?: (data: Record<string, unknown>) => WriteResult
  /** Extra content shown above the table. */
  header?: ReactNode
  /** Open a row on its own route (e.g. '/admin/kyc/:id') instead of the modal. */
  detailPath?: string
  /** Create on its own route instead of the modal. */
  createPath?: string
}

/** List + detail + create for one entity: the standard composition every CRUD screen uses. */
export function EntityScreen({ entity, actor, staffView, columns, filter, statusTabs = true, canCreate = false, canEdit = false, canDelete = false, createFixed, createFields, editFields, createLabel, toolbar, createWith, header, detailPath, createPath }: Props) {
  const navigate = useNavigate()
  const ready = useLoaded(entity)
  const meta = metaOf(entity)
  const all = useRows(entity)
  const rows = useMemo(() => (filter ? all.filter(filter) : all), [all, filter])
  const [tab, setTab] = useState('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const sf = meta.statusField
  const statuses = useMemo(() => (sf ? [...new Set(rows.map((r) => String(r[sf] ?? '')))].filter(Boolean) : []), [rows, sf])
  const visible = sf && tab !== 'all' ? rows.filter((r) => String(r[sf]) === tab) : rows

  return (
    <div data-entity={entity}>
      <div className="mb-s3 flex flex-wrap items-center justify-between gap-s3">
        <p className="text-sm text-content-subtle">{fill(S.common.recordCount, { count: visible.length })}</p>
        <div className="flex flex-wrap gap-s2">
          {toolbar}
          {canCreate ? <Button onClick={() => (createPath ? navigate(createPath) : setCreating(true))}>{createLabel ?? fill(S.common.newRecord, { label: meta.label.toLowerCase() })}</Button> : null}
        </div>
      </div>
      {header}
      {statusTabs && sf && statuses.length > 1 ? (
        <Tabs
          items={[{ id: 'all', label: S.common.all, count: rows.length }, ...statuses.map((s) => ({ id: s, label: humanize(s), count: rows.filter((r) => String(r[sf]) === s).length }))]}
          active={tab}
          onChange={setTab}
        />
      ) : null}
      {ready ? <EntityTable entity={entity} rows={visible} columns={columns} onOpen={(r) => (detailPath ? navigate(detailPath.replace(':id', r.id)) : setOpenId(r.id))} /> : <TableSkeleton cols={Math.min(columns.length, 6)} />}
      <RecordModal entity={entity} id={openId} actor={actor} staffView={staffView} canEdit={canEdit} canDelete={canDelete} editFields={editFields} onClose={() => setOpenId(null)} />
      <Modal open={creating} wide title={fill(S.common.newRecord, { label: meta.label.toLowerCase() })} onClose={() => setCreating(false)}>
        <EntityForm entity={entity} actor={actor} fixed={createFixed} only={createFields} staffView={staffView} submitLabel={S.common.create} submitWith={createWith} onDone={() => setCreating(false)} onCancel={() => setCreating(false)} />
      </Modal>
    </div>
  )
}
