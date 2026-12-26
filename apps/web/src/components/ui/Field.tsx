import type { ReactNode } from 'react'
import { humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'

const control = 'w-full rounded-md border border-border bg-surface-raised px-s3 py-s2 text-sm text-content placeholder:text-content-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-muted'

export function FieldShell({ id, label, hint, error, required, children }: { id: string; label: ReactNode; hint?: ReactNode; error?: string; required?: boolean; children: ReactNode }) {
  return (
    <div className="space-y-s1">
      <label htmlFor={id} className="flex items-center gap-s2 text-sm font-medium text-content">
        {label}
        {required ? <span className="text-xs font-normal text-danger">{S.common.required}</span> : null}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-content-subtle">{hint}</p> : null}
      {error ? <p className="text-xs text-danger" role="alert">{error}</p> : null}
    </div>
  )
}

type Base = { id: string; label: ReactNode; hint?: ReactNode; error?: string; required?: boolean; disabled?: boolean }

export function TextField({ value, onChange, type = 'text', placeholder, inputMode, ...f }: Base & { value: string; onChange: (v: string) => void; type?: string; placeholder?: string; inputMode?: 'numeric' | 'tel' | 'email' | 'text' | 'decimal' }) {
  return (
    <FieldShell {...f}>
      <input id={f.id} name={f.id} type={type} value={value} inputMode={inputMode} placeholder={placeholder} disabled={f.disabled} onChange={(e) => onChange(e.target.value)} className={control} aria-invalid={Boolean(f.error)} />
    </FieldShell>
  )
}

export function TextArea({ value, onChange, rows = 3, placeholder, ...f }: Base & { value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  return (
    <FieldShell {...f}>
      <textarea id={f.id} name={f.id} value={value} rows={rows} placeholder={placeholder} disabled={f.disabled} onChange={(e) => onChange(e.target.value)} className={control} aria-invalid={Boolean(f.error)} />
    </FieldShell>
  )
}

export function SelectField({ value, onChange, options, labels, allowEmpty = true, ...f }: Base & { value: string; onChange: (v: string) => void; options: readonly string[]; labels?: Record<string, string>; allowEmpty?: boolean }) {
  return (
    <FieldShell {...f}>
      <select id={f.id} name={f.id} value={value} disabled={f.disabled} onChange={(e) => onChange(e.target.value)} className={control} aria-invalid={Boolean(f.error)}>
        {allowEmpty ? <option value="">{S.common.selectPlaceholder}</option> : null}
        {options.map((o) => (
          <option key={o} value={o}>
            {labels?.[o] ?? humanize(o)}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}

export function CheckboxField({ id, label, checked, onChange, disabled, error }: { id: string; label: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; error?: string }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-s2 text-sm text-content">
        <input id={id} name={id} type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 rounded-sm border-border accent-primary" />
        <span>{label}</span>
      </label>
      {error ? <p className="mt-s1 text-xs text-danger" role="alert">{error}</p> : null}
    </div>
  )
}

export function MultiSelectField({ value, onChange, options, labels, ...f }: Base & { value: string[]; onChange: (v: string[]) => void; options: readonly string[]; labels?: Record<string, string> }) {
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o])
  return (
    <FieldShell {...f}>
      <div id={f.id} className="flex flex-wrap gap-s2">
        {options.map((o) => {
          const on = value.includes(o)
          return (
            <button key={o} type="button" disabled={f.disabled} onClick={() => toggle(o)} aria-pressed={on} className={`rounded-pill border px-s3 py-s1 text-xs font-medium transition-colors ${on ? 'border-primary bg-primary/10 text-primary' : 'border-border text-content-subtle hover:bg-muted'}`}>
              {labels?.[o] ?? humanize(o)}
            </button>
          )
        })}
      </div>
    </FieldShell>
  )
}
