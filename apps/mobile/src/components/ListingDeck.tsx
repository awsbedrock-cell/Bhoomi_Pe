import { useRef } from 'react'
import { Animated, Image, PanResponder, Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useDeck } from '@shared/view/land'
import { imageSource } from '@mobile/lib/images'
import { SMALL } from '@mobile/lib/look'
import Button from './Button'
import EmptyState from './EmptyState'

const FAR = 90
/** Swipe right to save, left for the next one; the two buttons do the same. */
export default function ListingDeck(p: BlockProps) {
  const d = useDeck(p)
  const latest = useRef(d)
  latest.current = d
  const x = useRef(new Animated.Value(0)).current
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_, g) => x.setValue(g.dx),
    onPanResponderRelease: (_, g) => { x.setValue(0); if (g.dx > FAR) latest.current.save(); else if (g.dx < -FAR) latest.current.skip() },
    onPanResponderTerminate: () => x.setValue(0),
  })).current
  if (!d.card) return d.empty ? null : <EmptyState title="You have seen all of them" label="Start again" onPress={d.restart} />
  return (
    <View accessibilityLabel={t('One by one')} className="gap-s3">
      <Animated.View {...pan.panHandlers} style={{ transform: [{ translateX: x }] }}>
        <Pressable role="link" accessibilityLabel={d.card.title} onPress={d.open} className="overflow-hidden rounded-lg bg-ink">
          <Image source={imageSource(d.card.photo)} resizeMode="cover" className="h-80 w-full" />
          <View className="gap-s1 p-s4">
            <Text className="text-2xl font-extrabold text-on-ink">{d.card.price}</Text>
            <Text className="text-base font-bold text-on-ink">{d.card.title}</Text>
            <Text className="text-sm text-on-ink">{d.card.place} · {d.card.size}</Text>
          </View>
        </Pressable>
      </Animated.View>
      <View className="flex-row gap-s3">
        <View className="flex-1"><Button tone="secondary" icon="forward" label={t('Next')} onPress={d.skip} /></View>
        <View className="flex-1"><Button icon="heart" label={t('Save')} onPress={d.save} /></View>
      </View>
      <Text className={`${SMALL} text-center`}>{t('{n} more to see', { n: d.left - 1 })}</Text>
    </View>
  )
}
