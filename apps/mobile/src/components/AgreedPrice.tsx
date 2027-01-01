import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { useAgreedPrice } from '@shared/view/parts'
import { SMALL } from '@mobile/lib/look'
import Button from './Button'
import Card from './Card'

export default function AgreedPrice(p: BlockProps) {
  const a = useAgreedPrice(p)
  if (a.hidden) return null
  return (
    <Card title={a.title}>
      <View className="gap-s3">
        <Text className="text-2xl font-extrabold text-content">{a.price}</Text>
        {a.note ? <Text className={SMALL}>{a.note}</Text> : null}
        {a.disputed ? <Text role="status" className="rounded-md bg-warning-soft p-s3 text-sm font-semibold text-content">{a.disputed}</Text> : null}
        <Button steps={a.actions} />
      </View>
    </Card>
  )
}
