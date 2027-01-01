import { useId } from 'react'
import { device } from '@shared/lib/device'
import { t } from '@shared/lib/i18n'
import type { FieldDef, Values } from '@shared/view/types'
import ChoiceList from './ChoiceList'
import DateTimeChoice from './DateTimeChoice'

type Form = { fields: FieldDef[]; values: Values; set: (key: string, v: unknown) => void; errors: Record<string, string>; problems: string[] }
type Props = { field?: FieldDef; value?: unknown; error?: string; onChange?: (v: unknown) => void; form?: Form }
const BOX = 'min-h-[44px] w-full rounded-md border border-border bg-surface-raised px-s3 py-s2 text-base text-content placeholder:text-content-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-muted aria-[invalid=true]:border-danger'
const TYPE: Record<string, string> = { password: 'password', email: 'email', phone: 'tel', date: 'date', code: 'text', number: 'text', money: 'text' }
const KEYS: Record<string, 'numeric' | 'decimal' | 'tel' | 'email'> = { phone: 'tel', code: 'numeric', number: 'decimal', money: 'decimal', email: 'email' }
/** Label, input, help and error. With `form` it draws every field of the form, and the problems that belong to none. */
export default function Field({ field, value, error, onChange, form }: Props) {
  const id = useId()
  if (form) {
    return (
      <>
        {form.fields.map((f) => <Field key={f.key} field={f} value={form.values[f.key]} error={form.errors[f.key]} onChange={(v) => form.set(f.key, v)} />)}
        {form.problems.length ? <div role="alert" className="rounded-md bg-danger-soft p-s3 text-sm font-medium text-danger">{form.problems.map((p) => <p key={p}>{p}</p>)}</div> : null}
      </>
    )
  }
  if (!field) return null
  const text = value == null ? '' : String(value)
  const set = (v: unknown) => onChange?.(v)
  const note = `${id}-note`
  const same = { id, name: field.key, 'aria-invalid': Boolean(error), 'aria-describedby': error || field.help ? note : undefined, required: field.required }
  const foot = error ? <p id={note} role="alert" className="mt-s1 text-sm font-medium text-danger">{error}</p> : field.help ? <p id={note} className="mt-s1 text-sm text-content-subtle">{field.help}</p> : null
  if (field.input === 'checkbox') {
    return (
      <div>
        <label htmlFor={id} className="flex min-h-[44px] cursor-pointer items-center gap-s3 text-base text-content">
          <input {...same} type="checkbox" checked={value === true} onChange={(e) => set(e.target.checked)} className="h-5 w-5 shrink-0 accent-primary" />
          <span>{field.label}</span>
        </label>
        {foot}
      </div>
    )
  }
  const many = ['choice', 'multi', 'datetime', 'photo'].includes(field.input)
  const name = <>{field.label}{field.required ? null : <span className="ml-s2 font-normal text-content-subtle">{/\(/.test(field.label) ? '' : t('optional')}</span>}</>
  const input = field.input === 'textarea' ? <textarea {...same} rows={3} value={text} maxLength={field.max} placeholder={field.placeholder} onChange={(e) => set(e.target.value)} className={BOX} />
    : field.input === 'select' ? (
      <select {...same} value={text} onChange={(e) => set(e.target.value)} className={BOX}>
        <option value="">{t('Choose')}</option>
        {(field.options ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    ) : field.input === 'choice' ? <ChoiceList options={field.options ?? []} value={text} onPick={set} label={field.label} />
    : field.input === 'multi' ? <ChoiceList many options={field.options ?? []} value={Array.isArray(value) ? value.map(String) : []} onPick={set} label={field.label} />
    : field.input === 'datetime' ? <DateTimeChoice value={text} onPick={set} label={field.label} />
    : field.input === 'photo' ? (
      <div className="flex items-center gap-s3">
        {text ? <img src={text} alt={field.label} className="h-20 w-28 rounded-md object-cover" /> : null}
        <button type="button" onClick={() => void device.pickPhoto().then((p) => p && set(p.src))} className="min-h-[44px] rounded-md border border-border px-s4 font-bold text-primary-strong">{t(text ? 'Take another photo' : 'Add a photo')}</button>
      </div>
    )
    : field.input === 'readonly' ? <p id={id} className="rounded-md bg-muted px-s3 py-s2 text-content">{text || '—'}</p>
    : (
      <div className="flex items-stretch gap-s2">
        {field.input === 'phone' || field.input === 'money' ? <span className="flex items-center rounded-md bg-muted px-s3 font-bold text-content-subtle">{field.input === 'phone' ? '+91' : '₹'}</span> : null}
        <input {...same} type={TYPE[field.input] ?? 'text'} inputMode={KEYS[field.input]} autoComplete={field.input === 'phone' ? 'tel-national' : field.input === 'code' ? 'one-time-code' : undefined} value={field.input === 'date' ? text.slice(0, 10) : text} maxLength={field.max} placeholder={field.placeholder}
          onChange={(e) => set(KEYS[field.input] && field.input !== 'email' ? e.target.value.replace(field.input === 'phone' || field.input === 'code' ? /\D/g : /[^\d.-]/g, '').slice(0, field.input === 'phone' ? 10 : 20) : e.target.value)} className={BOX} />
      </div>
    )
  return (
    <div data-field={field.key}>
      {many ? <p className="mb-s2 text-sm font-bold text-content">{name}</p> : <label htmlFor={id} className="mb-s2 block text-sm font-bold text-content">{name}</label>}
      {input}
      {foot}
    </div>
  )
}
