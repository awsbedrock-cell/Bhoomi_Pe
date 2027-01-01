import { Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { nav } from '@shared/lib/nav'
import { useTiles } from '@shared/view/parts'
import { ROW, SMALL, STRONG } from '@mobile/lib/look'
import Card from './Card'
import Icon from './Icon'

export default function DeskTiles(p: BlockProps) {
  const tiles = useTiles(p)
  if (!tiles.length) return null
  return (
    <Card>
      {tiles.map((x) => (
        <Pressable key={x.id} role="link" onPress={() => nav.go(x.to)} className={ROW}>
          <View className="h-11 w-11 items-center justify-center rounded-pill bg-primary-soft"><Icon name={x.icon} color="primaryStrong" /></View>
          <View className="flex-1"><Text className={STRONG}>{x.label}</Text><Text className={SMALL}>{x.text}</Text></View>
          {x.count ? <Text accessibilityLabel={t('{n} waiting', { n: x.count })} className="min-w-[32px] rounded-pill bg-accent px-s2 py-1 text-center text-sm font-bold text-ink">{x.count}</Text> : null}
        </Pressable>
      ))}
    </Card>
  )
}
