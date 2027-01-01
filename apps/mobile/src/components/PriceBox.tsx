import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { usePrice } from '@shared/view/parts'
import { BODY, SMALL, STRONG, TONE } from '@mobile/lib/look'
import Button from './Button'
import Card from './Card'

export default function PriceBox(p: BlockProps) {
  const b = usePrice(p)
  if (b.hidden) return null
  const tone = b.tone === 'danger' || b.tone === 'warning' ? b.tone : 'info'
  return (
    <Card title={b.title}>
      <View className="gap-s3">
        <View className="flex-row flex-wrap items-baseline gap-s2"><Text className="text-3xl font-extrabold text-content">{b.price}</Text><Text className={SMALL}>{b.sample}</Text></View>
        <Text className={BODY}>{b.includes}</Text>
        <Text className={SMALL}>{b.refund}</Text>
        {b.message ? <View role="status" className={`rounded-md p-s3 ${TONE[tone]}`}><Text className={STRONG}>{b.message}</Text></View> : null}
        {b.needPick ? <Text className={STRONG}>{b.needPick}</Text> : <Button steps={b.actions} />}
        {b.tries.map((x) => <Text key={x.id} className={SMALL}>{x.text}</Text>)}
      </View>
    </Card>
  )
}
