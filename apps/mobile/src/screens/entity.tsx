/**
 * Generic entity screens — the mobile counterparts of web's EntityDetailPage / EntityCreatePage / EntityTable.
 * Driven entirely by the shared entity metadata (fields, spec labels, transitions, rules), so every table in the
 * shared contract gets a list, a record page, its lifecycle actions and a create form on mobile.
 */
import { useState } from 'react'
import { Text, View } from 'react-native'
import { router } from 'expo-router'
import type { EntityRecord, FieldMeta } from '@shared/lib/entity'
import { availableTransitions } from '@shared/lib/rules'
import { display, fill, humanize } from '@shared/lib/format'
import { fieldLabel, refTitle } from '@shared/lib/labels'
import { metaOf, type EntityKey } from '@shared/store/registry'
import { db, derived, useRecord, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
import { Screen } from '../components/ui/Screen'
import { Alert, Badge, Card, Empty, KeyValue, Row } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Choice, TextField, Toggle } from '../components/ui/Field'
import { H1, H2, Small } from '../components/ui/Text'
import { ROUTE_TABLE } from './routeTable'

/** The record page route for an entity, if the route map has one (first match wins). */
export function detailPathFor(entity: string): string | undefined {
  return ROUTE_TABLE.find((r) => r.kind === 'detail' && r.entity === entity)?.path
}
export const fillPath = (pattern: string, id: string) => pattern.replace(/:[A-Za-z]+/, encodeURIComponent(id))

export function valueText(f: FieldMeta, v: unknown): string {
  if (v == null || v === '') return '—'
  if (f.input === 'ref' && f.ref) return refTitle(f.ref, v)
  if (f.input === 'checkbox') return v ? S.common.yes : S.common.no
  if (f.input === 'select' || f.input === 'multiselect') return Array.isArray(v) ? v.map(humanize).join(', ') : humanize(v)
  if (f.input === 'money') return `₹ ${display(v)}`
  return display(v)
}

export function recordTitle(entity: string, r: EntityRecord): string {
  const m = metaOf(entity)
  const f = m.fields.find((x) => x.key === m.titleField)
  return f ? valueText(f, r[m.titleField]) : display(r[m.titleField]) || r.id
}

const OWNER_FIELDS = ['accountId', 'buyerId', 'buyerAccountId', 'sellerId', 'brokerId', 'recipientAccountId', 'requesterAccountId']

/** Customers see only their own rows of a table; staff see every row (same rule the web desks follow). */
export function useVisibleRows(entity: EntityKey): EntityRecord[] {
  const rows = useRows(entity)
  const { persona, isStaff } = useSession()
  if (isStaff) return rows
  const mine = [persona.accountId, persona.sellerId, persona.brokerId].filter(Boolean)
  const owned = OWNER_FIELDS.filter((f) => metaOf(entity).fields.some((x) => x.key === f))
  if (!owned.length) return entity === 'listing' ? rows.filter((r) => r.status === 'VERIFIED') : rows
  return rows.filter((r) => owned.some((f) => mine.includes(String(r[f] ?? ''))))
}

export function EntityList({ entity, limit = 25, testID }: { entity: EntityKey; limit?: number; testID?: string }) {
  const meta = metaOf(entity)
  const rows = useVisibleRows(entity)
  const path = detailPathFor(entity)
  return (
    <Card>
      <View className="mb-s2 flex-row items-center justify-between">
        <H2>{meta.labelPlural}</H2>
        <Small>{fill(S.common.recordCount, { count: rows.length })}</Small>
      </View>
      {rows.length === 0 ? <Empty title={S.common.noRecords} body={S.common.noRecordsHint} /> : null}
      {rows.slice(0, limit).map((r) => (
        <Row
          key={r.id}
          testID={testID ? `${testID}-${r.id}` : undefined}
          title={recordTitle(entity, r)}
          hint={meta.statusField ? humanize(r[meta.statusField]) : r.id}
          onPress={path ? () => router.navigate(fillPath(path, r.id) as never) : undefined}
        />
      ))}
      {rows.length > limit ? <Small className="pt-s2">{fill(S.mobile.moreRows, { count: rows.length - limit })}</Small> : null}
    </Card>
  )
}

/** Record fields, hiding staff-only fields from customers. */
export function RecordFields({ entity, record }: { entity: EntityKey; record: EntityRecord }) {
  const { isStaff } = useSession()
  const meta = metaOf(entity)
  const d = derived(entity, record)
  const shown = { ...record, ...d }
  return (
    <Card>
      {meta.fields.filter((f) => isStaff || !f.staffOnly).map((f) => (
        <KeyValue key={f.key} label={fieldLabel(entity, f.key)} value={valueText(f, shown[f.key])} />
      ))}
    </Card>
  )
}

/** Lifecycle actions the current role may take in the record's current state (shared transitions + rules). */
export function TransitionActions({ entity, record }: { entity: EntityKey; record: EntityRecord }) {
  const { actor } = useSession()
  const meta = metaOf(entity)
  const [errors, setErrors] = useState<string[]>([])
  const [done, setDone] = useState('')
  const [inputs, setInputs] = useState<Record<string, string>>({})
  if (!meta.statusField) return null
  const ts = availableTransitions(meta.transitions, record[meta.statusField], actor.role)
  if (!ts.length) return null
  return (
    <Card className="gap-s3">
      <H2>{S.common.actions}</H2>
      {done ? <Alert tone="success">{done}</Alert> : null}
      {errors.map((e) => <Alert key={e} tone="danger">{e}</Alert>)}
      {[...new Set(ts.flatMap((t) => t.inputs ?? []))].map((k) => (
        <TextField key={k} label={fieldLabel(entity, k)} value={inputs[k] ?? ''} onChange={(v) => setInputs((s) => ({ ...s, [k]: v }))} />
      ))}
      {ts.map((t) => (
        <Button
          key={t.action}
          testID={`action-${t.action}`}
          variant={t.tone === 'danger' ? 'danger' : t.tone === 'neutral' ? 'secondary' : 'primary'}
          onPress={() => {
            const r = db.transition(entity, record.id, t.action, inputs, actor)
            setErrors(r.ok ? [] : [...r.errors, ...Object.values(r.fieldErrors)])
            setDone(r.ok ? fill(S.mobile.actionDone, { action: t.label }) : '')
          }}
        >
          {t.label}
        </Button>
      ))}
    </Card>
  )
}

export function EntityDetail({ entity, id, backTo, related = [], canEdit, editFields }: {
  entity: EntityKey
  id: string
  backTo: string
  related?: { entity: EntityKey; foreignKey: string; detailPath?: string }[]
  canEdit?: boolean
  editFields?: string[]
}) {
  const meta = metaOf(entity)
  const record = useRecord(entity, id)
  if (!record) {
    return (
      <Screen title={S.common.notFound} backTo={backTo}>
        <Empty title={S.common.notFound} body={fill(S.common.notFoundBody, { label: meta.label.toLowerCase() })} />
      </Screen>
    )
  }
  return (
    <Screen title={meta.label} backTo={backTo} testID="record">
      <H1 testID="record-title">{recordTitle(entity, record)}</H1>
      {meta.statusField ? <Badge tone="primary">{humanize(record[meta.statusField])}</Badge> : null}
      <TransitionActions entity={entity} record={record} />
      {canEdit ? <EditCard entity={entity} record={record} fields={editFields} /> : null}
      <RecordFields entity={entity} record={record} />
      {related.map((rel) => <RelatedList key={`${rel.entity}-${rel.foreignKey}`} parentId={record.id} {...rel} />)}
    </Screen>
  )
}

function RelatedList({ entity, foreignKey, parentId, detailPath }: { entity: EntityKey; foreignKey: string; parentId: string; detailPath?: string }) {
  const rows = useRows(entity).filter((r) => r[foreignKey] === parentId)
  const path = detailPath ?? detailPathFor(entity)
  return (
    <Card>
      <H2>{metaOf(entity).labelPlural}</H2>
      {rows.length === 0 ? <Small>{S.common.noRecords}</Small> : null}
      {rows.map((r) => (
        <Row key={r.id} title={recordTitle(entity, r)} hint={r.id} onPress={path ? () => router.navigate(fillPath(path, r.id) as never) : undefined} />
      ))}
    </Card>
  )
}

/** Editable fields form; values are validated by the shared spec + rules on save, exactly as on web. */
function FieldInputs({ entity, fields, values, set, errors }: { entity: EntityKey; fields: readonly FieldMeta[]; values: Record<string, unknown>; set: (k: string, v: unknown) => void; errors: Record<string, string> }) {
  return (
    <>
      {fields.map((f) => {
        const label = fieldLabel(entity, f.key)
        const v = values[f.key]
        if (f.input === 'checkbox') return <Toggle key={f.key} label={label} value={Boolean(v)} onChange={(x) => set(f.key, x)} />
        if (f.input === 'select' && f.options) {
          return (
            <View key={f.key} className="gap-s2">
              <Text className="text-sm font-semibold text-content">{label}</Text>
              {f.options.map((o) => <Choice key={o} label={humanize(o)} selected={v === o} onPress={() => set(f.key, o)} />)}
              {errors[f.key] ? <Text className="text-sm text-danger">{errors[f.key]}</Text> : null}
            </View>
          )
        }
        const numeric = f.input === 'number' || f.input === 'money'
        return (
          <TextField
            key={f.key}
            label={label}
            value={v == null ? '' : String(v)}
            onChange={(x) => set(f.key, numeric ? (x === '' ? '' : Number(x.replace(/[^\d.]/g, ''))) : x)}
            keyboard={numeric ? 'number-pad' : f.input === 'phone' ? 'phone-pad' : f.input === 'email' ? 'email-address' : 'default'}
            multiline={f.input === 'textarea'}
            error={errors[f.key]}
          />
        )
      })}
    </>
  )
}

const editable = (f: FieldMeta) => !f.locked && f.input !== 'readonly' && f.input !== 'multiselect' && f.input !== 'ref'

function EditCard({ entity, record, fields }: { entity: EntityKey; record: EntityRecord; fields?: string[] }) {
  const { actor } = useSession()
  const meta = metaOf(entity)
  const list = meta.fields.filter((f) => (fields ? fields.includes(f.key) : editable(f)))
  const [values, setValues] = useState<Record<string, unknown>>(() => Object.fromEntries(list.map((f) => [f.key, record[f.key]])))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  return (
    <Card className="gap-s3">
      <H2>{fill(S.common.editRecord, { label: meta.label.toLowerCase() })}</H2>
      {msg ? <Alert tone="success">{msg}</Alert> : null}
      <FieldInputs entity={entity} fields={list} values={values} set={(k, v) => setValues((s) => ({ ...s, [k]: v }))} errors={errors} />
      <Button
        testID="save-record"
        onPress={() => {
          const r = db.update(entity, record.id, values, actor)
          setErrors(r.ok ? {} : r.fieldErrors)
          setMsg(r.ok ? S.common.saved : '')
        }}
      >
        {S.common.save}
      </Button>
    </Card>
  )
}

export function EntityCreate({ entity, backTo, fields, fixed = {}, donePath }: { entity: EntityKey; backTo: string; fields?: string[]; fixed?: Record<string, string>; donePath?: string }) {
  const { actor } = useSession()
  const meta = metaOf(entity)
  const list = meta.fields.filter((f) => (fields ? fields.includes(f.key) : editable(f)))
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [general, setGeneral] = useState<string[]>([])
  return (
    <Screen title={fill(S.common.newRecord, { label: meta.label.toLowerCase() })} backTo={backTo}>
      {general.map((e) => <Alert key={e} tone="danger">{e}</Alert>)}
      <FieldInputs entity={entity} fields={list} values={values} set={(k, v) => setValues((s) => ({ ...s, [k]: v }))} errors={errors} />
      <Button
        testID="create-record"
        onPress={() => {
          const r = db.create(entity, { ...values, ...fixed }, actor)
          if (!r.ok) {
            setErrors(r.fieldErrors)
            setGeneral(r.errors)
            return
          }
          const path = detailPathFor(entity)
          router.replace((donePath ?? (path ? fillPath(path, r.record.id) : backTo)) as never)
        }}
      >
        {S.common.create}
      </Button>
    </Screen>
  )
}
