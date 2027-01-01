import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { useEntityForm } from '@shared/view/records'
import { GOOD } from '@mobile/lib/look'
import Button from './Button'
import Card from './Card'
import Field from './Field'

export default function EntityForm(p: BlockProps) {
  const f = useEntityForm(p)
  if (f.hidden) return null
  return (
    <Card title={f.title}>
      <View className="gap-s4">
        <Field form={f} />
        <Button name="submit" label={f.label} onPress={f.submit} />
        {f.message ? <Text role="status" className={GOOD}>{f.message}</Text> : null}
      </View>
    </Card>
  )
}
