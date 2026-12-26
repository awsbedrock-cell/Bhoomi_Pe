import { useState } from 'react'
import type { EntityRecord, FieldMeta } from '@shared/lib/entity'
import { db, type Actor, type WriteResult } from '@shared/store/store'
import { metaOf, type EntityKey } from '@shared/store/registry'
import { Button } from '../ui/Button'
import { ErrorList } from '../ui/Alert'
import { S } from '@shared/strings/en'
import { FieldInput } from './FieldInput'

type Props = {
  entity: EntityKey
  actor: Actor
  initial?: EntityRecord
  /** Pre-filled values for a new record (does not switch the form to edit mode). */
  defaults?: Record<string, unknown>
  /** Values set by the screen (e.g. the signed-in seller's id) and not shown as inputs. */
  fixed?: Record<string, unknown>
  /** Restrict the form to these fields (default: every unlocked field). */
  only?: readonly string[]
  staffView: boolean
  submitLabel?: string
  onDone: (record: EntityRecord) => void
  /** Submit through a workflow instead of a plain create/update. */
  submitWith?: (data: Record<string, unknown>) => WriteResult
  onCancel?: () => void
}

/** Create/edit form generated from the entity mockup; validation and rules run in the store. */
export function EntityForm({ entity, actor, initial, defaults, fixed = {}, only, staffView, submitLabel, onDone, onCancel, submitWith }: Props) {
  const meta = metaOf(entity)
  const fields: FieldMeta[] = meta.fields.filter((f) => (only ? only.includes(f.key) : !f.locked && f.input !== 'readonly') && (staffView || !f.staffOnly) && !(f.key in fixed))
  const [values, setValues] = useState<Record<string, unknown>>(() => ({ ...(defaults ?? {}), ...(initial ?? {}) }))
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<string[]>([])

  const submit = () => {
    const data = { ...values, ...fixed }
    const res = submitWith ? submitWith(data) : initial ? db.update(entity, initial.id, data, actor) : db.create(entity, data, actor)
    if (res.ok) {
      onDone(res.record)
    } else {
      setFieldErrors(res.fieldErrors)
      setErrors([...res.errors, ...Object.entries(res.fieldErrors).filter(([k]) => !fields.some((f) => f.key === k)).map(([, v]) => v)])
    }
  }

  return (
    <form
      className="space-y-s4"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      noValidate
    >
      <ErrorList title={S.common.errorsTitle} errors={errors} />
      <div className="grid gap-s4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={f.input === 'textarea' || f.input === 'multiselect' ? 'sm:col-span-2' : ''}>
            <FieldInput entity={entity} field={f} value={values[f.key]} error={fieldErrors[f.key]} onChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap justify-end gap-s2">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel}>
            {S.common.cancel}
          </Button>
        ) : null}
        <Button type="submit">{submitLabel ?? S.common.save}</Button>
      </div>
    </form>
  )
}
