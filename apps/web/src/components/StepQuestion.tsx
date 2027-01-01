import type { BlockProps } from '@shared/view/types'
import { useQuestion } from '@shared/view/parts'
import Button from './Button'
import ChoiceList from './ChoiceList'
import Field from './Field'

export default function StepQuestion(p: BlockProps) {
  const q = useQuestion(p)
  if (q.hidden) return null
  return (
    <section className="space-y-s6">
      {q.question ? <h2 className="font-display text-xl font-bold text-content">{q.question}</h2> : null}
      {q.help ? <p className="!mt-s2 text-content-subtle">{q.help}</p> : null}
      {q.choices.length ? <ChoiceList big options={q.choices} value={q.picked} label={q.question} onPick={(v) => { const c = q.choices.find((x) => x.value === v); if (c) q.pick(c) }} /> : null}
      {q.none ? <p className="rounded-md bg-muted p-s4 text-content">{q.none}</p> : null}
      {q.problem ? <p role="alert" className="rounded-md bg-danger-soft p-s3 font-medium text-danger">{q.problem}</p> : null}
      {q.form ? (
        <form noValidate className="space-y-s4" onSubmit={(e) => { e.preventDefault(); q.form?.submit() }}>
          <Field form={q.form} />
          <Button wide label={q.submit} onPress={q.form.submit} name="submit" />
          {q.form.message ? <p role="status" className="rounded-md bg-success-soft p-s3 text-sm font-medium text-success">{q.form.message}</p> : null}
        </form>
      ) : null}
      <Button wide steps={q.links} />
    </section>
  )
}
