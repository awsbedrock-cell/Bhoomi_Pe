import type { FieldMeta } from '@shared/lib/entity'
import { CheckboxField, MultiSelectField, SelectField, TextArea, TextField } from '../ui/Field'
import { db } from '@shared/store/store'
import type { EntityKey } from '@shared/store/registry'
import { fieldLabel, refTitle } from '@shared/lib/labels'

const toLocalInput = (iso: unknown) => {
  if (!iso) return ''
  const d = new Date(String(iso))
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const refRows = (field: FieldMeta) =>
  db.all(field.ref as EntityKey).filter((r) => Object.entries(field.refFilter ?? {}).every(([k, v]) => r[k] === v))

/** One form control, chosen from the field meta in the entity mockup. */
export function FieldInput({ entity, field, value, onChange, error, idPrefix = 'f' }: { entity: string; field: FieldMeta; value: unknown; onChange: (v: unknown) => void; error?: string; idPrefix?: string }) {
  const id = `${idPrefix}-${entity}-${field.key}`
  const label = fieldLabel(entity, field.key)
  switch (field.input) {
    case 'checkbox':
      return <CheckboxField id={id} label={label} checked={Boolean(value)} onChange={onChange} error={error} />
    case 'textarea':
      return <TextArea id={id} label={label} value={String(value ?? '')} onChange={onChange} error={error} />
    case 'number':
    case 'money':
      return <TextField id={id} label={label} type="number" inputMode="decimal" value={value == null ? '' : String(value)} onChange={(v) => onChange(v === '' ? null : Number(v))} error={error} />
    case 'phone':
      return <TextField id={id} label={label} type="tel" inputMode="tel" value={String(value ?? '')} onChange={onChange} error={error} />
    case 'email':
      return <TextField id={id} label={label} type="email" inputMode="email" value={String(value ?? '')} onChange={onChange} error={error} />
    case 'date':
      return <TextField id={id} label={label} type="date" value={String(value ?? '').slice(0, 10)} onChange={onChange} error={error} />
    case 'datetime':
      return <TextField id={id} label={label} type="datetime-local" value={toLocalInput(value)} onChange={(v) => onChange(v ? new Date(v).toISOString() : '')} error={error} />
    case 'select':
      return <SelectField id={id} label={label} value={String(value ?? '')} options={field.options ?? []} onChange={onChange} error={error} />
    case 'multiselect': {
      const options = field.ref ? refRows(field).map((r) => r.id) : (field.options ?? [])
      const labels = field.ref ? Object.fromEntries(options.map((o) => [o, refTitle(field.ref!, o)])) : undefined
      return <MultiSelectField id={id} label={label} value={Array.isArray(value) ? (value as string[]) : []} options={options} labels={labels} onChange={onChange} error={error} />
    }
    case 'ref': {
      const rows = refRows(field)
      const options = rows.map((r) => r.id)
      const labels = Object.fromEntries(rows.map((r) => [r.id, refTitle(field.ref!, r.id)]))
      return <SelectField id={id} label={label} value={String(value ?? '')} options={options} labels={labels} onChange={onChange} error={error} />
    }
    case 'readonly':
      return <TextField id={id} label={label} value={String(value ?? '')} onChange={() => undefined} disabled error={error} />
    default:
      return <TextField id={id} label={label} value={String(value ?? '')} onChange={onChange} error={error} />
  }
}
