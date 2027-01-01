import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useRecordActions } from '@shared/view/records'
import Button from './Button'
import Card from './Card'

export default function RecordActions(p: BlockProps) {
  const a = useRecordActions(p)
  return <Card title={a.title || t('What you can do')}>{a.steps.length || a.message ? <Button wide steps={a} /> : <p className="text-sm text-content-subtle">{a.none}</p>}</Card>
}
