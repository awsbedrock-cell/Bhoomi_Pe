/**
 * Route-level entity screens: a record's own page and a "new record" page. Every hub screen that is
 * "<thing> details" or "add a <thing>" is one of these, registered as a route in the App router.
 */
import { useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { EntityRecord } from '@shared/lib/entity'
import { db, useLoaded, useRecord, useRows, type WriteResult } from '@shared/store/store'
import { metaOf, type EntityKey } from '@shared/store/registry'
import { useSession } from '@shared/store/session'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { PageHeader } from '../ui/PageHeader'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Loader'
import { RecordDetail } from './RecordDetail'
import { TransitionActions } from './TransitionActions'
import { EntityForm } from './EntityForm'
import { EntityTable, type ColumnSpec } from './EntityTable'
import { refTitle } from '@shared/lib/labels'
import { EntityScreen as EntityScreenLazy } from './EntityScreen'

export type RelatedList = { entity: EntityKey; foreignKey: string; title: ReactNode; columns: ColumnSpec[]; detailPath?: string }

type DetailProps = {
  entity: EntityKey
  backTo: string
  title?: ReactNode
  canEdit?: boolean
  editFields?: readonly string[]
  canDelete?: boolean
  /** Records of other entities pointing at this one (shown under the detail). */
  related?: RelatedList[]
  /** Extra panel shown above the record (screen-specific help or actions). */
  children?: ReactNode | ((record: EntityRecord) => ReactNode)
  staffView?: boolean
}

function Related({ list, id }: { list: RelatedList; id: string }) {
  const navigate = useNavigate()
  const rows = useRows(list.entity).filter((r) => r[list.foreignKey] === id || (Array.isArray(r[list.foreignKey]) && (r[list.foreignKey] as unknown[]).includes(id)))
  return (
    <Card>
      <h2 className="mb-s3 text-lg font-extrabold text-content">{list.title}</h2>
      {rows.length ? <EntityTable entity={list.entity} rows={rows} columns={list.columns} onOpen={(r) => (list.detailPath ? navigate(list.detailPath.replace(':id', r.id)) : undefined)} /> : <p className="text-sm text-content-subtle">{S.common.none}</p>}
    </Card>
  )
}

/** One record on its own route: lifecycle actions, every visible field, derived values and related records. */
export function EntityDetailPage({ entity, backTo, title, canEdit = false, editFields, canDelete = false, related = [], children, staffView }: DetailProps) {
  const { id = '' } = useParams()
  const meta = metaOf(entity)
  const { actor, isStaff } = useSession()
  const navigate = useNavigate()
  const ready = useLoaded(entity)
  const record = useRecord(entity, id)
  const [editing, setEditing] = useState(false)
  const staff = staffView ?? isStaff
  if (!ready) {
    return (
      <div>
        <PageHeader backTo={backTo} backLabel={S.common.back} title={meta.label} />
        <Card>
          <div className="space-y-s3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </Card>
      </div>
    )
  }
  if (!record) {
    return (
      <div>
        <PageHeader backTo={backTo} backLabel={S.common.back} title={meta.label} />
        <EmptyState title={S.common.notFound} body={fill(S.common.notFoundBody, { label: meta.label.toLowerCase() })} />
      </div>
    )
  }
  return (
    <div className="space-y-s6" data-entity={entity} data-record={record.id}>
      <PageHeader
        backTo={backTo}
        backLabel={S.common.back}
        eyebrow={meta.label}
        title={title ?? refTitle(entity, record.id)}
        actions={
          <>
            {canEdit && !editing ? (
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                {S.common.edit}
              </Button>
            ) : null}
            {canDelete ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  db.remove(entity, record.id, actor)
                  navigate(backTo)
                }}
              >
                {S.common.delete}
              </Button>
            ) : null}
          </>
        }
      />
      {typeof children === 'function' ? children(record) : children}
      {editing ? (
        <Card>
          <EntityForm entity={entity} actor={actor} initial={record} only={editFields} staffView={staff} submitLabel={S.common.save} onDone={() => setEditing(false)} onCancel={() => setEditing(false)} />
        </Card>
      ) : (
        <>
          <TransitionActions entity={entity} record={record} actor={actor} />
          <Card>
            <RecordDetail entity={entity} record={record} staffView={staff} />
            <p className="mt-s4 text-xs text-content-subtle">{record.id}</p>
          </Card>
        </>
      )}
      {related.map((r) => (
        <Related key={`${r.entity}.${r.foreignKey}`} list={r} id={record.id} />
      ))}
    </div>
  )
}

type CreateProps = {
  entity: EntityKey
  backTo: string
  title: ReactNode
  subtitle?: ReactNode
  fields?: readonly string[]
  fixed?: Record<string, unknown>
  defaults?: Record<string, unknown>
  /** Where to go after saving (':id' = the new record). */
  donePath: string
  createWith?: (data: Record<string, unknown>) => WriteResult
  staffView?: boolean
}

/** "New <record>" on its own route. Validation and rules run in the store; on success it opens the record. */
export function EntityCreatePage({ entity, backTo, title, subtitle, fields, fixed, defaults, donePath, createWith, staffView }: CreateProps) {
  const { actor, isStaff } = useSession()
  const navigate = useNavigate()
  return (
    <div className="max-w-3xl">
      <PageHeader backTo={backTo} backLabel={S.common.back} title={title} subtitle={subtitle} />
      <Card>
        <EntityForm entity={entity} actor={actor} only={fields} fixed={fixed} defaults={defaults} staffView={staffView ?? isStaff} submitLabel={S.common.create} submitWith={createWith} onDone={(r) => navigate(donePath.replace(':id', r.id))} onCancel={() => navigate(backTo)} />
      </Card>
    </div>
  )
}

type ListProps = {
  entity: EntityKey
  title: ReactNode
  subtitle?: ReactNode
  columns: ColumnSpec[]
  detailPath?: string
  createPath?: string
  filter?: (row: EntityRecord) => boolean
  canCreate?: boolean
  statusTabs?: boolean
  backTo?: string
  header?: ReactNode
}

/** A list screen on its own route: header + the standard entity list with filters, opening records on their routes. */
export function EntityListPage({ entity, title, subtitle, columns, detailPath, createPath, filter, canCreate, statusTabs, backTo, header }: ListProps) {
  const { actor, isStaff } = useSession()
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} backTo={backTo} backLabel={backTo ? S.common.back : undefined} />
      <EntityScreenLazy entity={entity} actor={actor} staffView={isStaff} columns={columns} filter={filter} detailPath={detailPath} createPath={createPath} canCreate={canCreate ?? Boolean(createPath)} statusTabs={statusTabs} header={header} />
    </div>
  )
}
