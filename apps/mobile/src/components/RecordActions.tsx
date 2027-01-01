import { Text } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useRecordActions } from '@shared/view/records'
import { SMALL } from '@mobile/lib/look'
import Button from './Button'
import Card from './Card'

export default function RecordActions(p: BlockProps) {
  const a = useRecordActions(p)
  const some = a.steps.length > 0 || Boolean(a.message)
  return <Card title={a.title || t('What you can do')}>{some ? <Button steps={a} /> : <Text className={SMALL}>{a.none}</Text>}</Card>
}
