import { useState } from 'react'
import type { EntityRecord } from '@shared/lib/entity'
import { availableTransitions, type Transition } from '@shared/lib/rules'
import { db, type Actor } from '@shared/store/store'
import { metaOf, type EntityKey } from '@shared/store/registry'
import { Button } from '../ui/Button'
import { ErrorList } from '../ui/Alert'
import { S } from '@shared/strings/en'
import { FieldInput } from './FieldInput'

/** Lifecycle actions the current actor may take on a record — straight from the entity's transition data. */
export function TransitionActions({ entity, record, actor, onDone, only }: { entity: EntityKey; record: EntityRecord; actor: Actor; onDone?: (r: EntityRecord) => void; /** Limit to these actions (a screen that does one job). */ only?: readonly string[] }) {
  const meta = metaOf(entity)
  const [pending, setPending] = useState<Transition | null>(null)
  const [inputs, setInputs] = useState<Record<string, unknown>>({})
  const [errors, setErrors] = useState<string[]>([])
  if (!meta.statusField) return null
  const options = availableTransitions(meta.transitions, record[meta.statusField], actor.role).filter((t) => !only || only.includes(t.action))
  if (!options.length) return null

  const run = (t: Transition, extra: Record<string, unknown>) => {
    const res = db.transition(entity, record.id, t.action, extra, actor)
    if (res.ok) {
      setPending(null)
      setInputs({})
      setErrors([])
      onDone?.(res.record)
    } else {
      setErrors([...res.errors, ...Object.values(res.fieldErrors)])
    }
  }

  const start = (t: Transition) => {
    setErrors([])
    if (t.inputs?.length) {
      setPending(t)
      setInputs(Object.fromEntries(t.inputs.map((k) => [k, record[k]])))
    } else {
      run(t, {})
    }
  }

  return (
    <div className="space-y-s3" data-testid="transition-actions">
      <div className="flex flex-wrap gap-s2">
        {options.map((t) => (
          <Button key={t.action} size="sm" variant={t.tone === 'danger' ? 'danger' : t.tone === 'primary' ? 'primary' : 'secondary'} onClick={() => start(t)} title={t.prdRef}>
            {t.label}
          </Button>
        ))}
      </div>
      {pending ? (
        <div className="space-y-s3 rounded-md border border-border bg-muted/50 p-s4">
          <p className="text-sm font-semibold text-content">{pending.label}</p>
          {pending.inputs?.map((k) => {
            const fm = meta.fields.find((f) => f.key === k) ?? { key: k, input: 'text' as const }
            const editable = fm.input === 'readonly' ? { ...fm, input: 'text' as const } : fm
            return <FieldInput key={k} idPrefix="t" entity={entity} field={editable} value={inputs[k]} onChange={(v) => setInputs((s) => ({ ...s, [k]: v }))} />
          })}
          <ErrorList title={S.common.errorsTitle} errors={errors} />
          <div className="flex gap-s2">
            <Button size="sm" variant={pending.tone === 'danger' ? 'danger' : 'primary'} onClick={() => run(pending, inputs)}>
              {S.common.confirm}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPending(null)}>
              {S.common.cancel}
            </Button>
          </div>
        </div>
      ) : (
        <ErrorList title={S.common.errorsTitle} errors={errors} />
      )}
    </div>
  )
}
