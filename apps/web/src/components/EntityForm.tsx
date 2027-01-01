import type { BlockProps } from '@shared/view/types'
import { useEntityForm } from '@shared/view/records'
import Button from './Button'
import Card from './Card'
import Field from './Field'

export default function EntityForm(p: BlockProps) {
  const f = useEntityForm(p)
  if (f.hidden) return null
  return (
    <Card title={f.title}>
      <form noValidate className="space-y-s4" onSubmit={(e) => { e.preventDefault(); f.submit() }}>
        <Field form={f} />
        <Button label={f.label} onPress={f.submit} name="submit" />
        {f.message ? <p role="status" className="rounded-md bg-success-soft p-s3 text-sm font-medium text-success">{f.message}</p> : null}
      </form>
    </Card>
  )
}
