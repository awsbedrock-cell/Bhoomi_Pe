import { useState } from 'react'
import { FlatList, Image, Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useClips } from '@shared/view/land'
import { imageSource } from '@mobile/lib/images'
import Button from './Button'
import EmptyState from './EmptyState'
import Icon from './Icon'

/** One clip fills the screen; the next one is a swipe away. */
export default function VideoFeed(p: BlockProps) {
  const v = useClips({ ...p, feed: true })
  const [tall, setTall] = useState(560)
  if (!v.clips.length) return <View className="p-s4"><EmptyState title={v.empty} text="New clips appear after our team has checked them." label="Change what you look for" to="/reels/start" icon="play" /></View>
  return (
    <FlatList className="flex-1" onLayout={(e) => setTall(Math.max(420, Math.round(e.nativeEvent.layout.height)))} data={v.clips} keyExtractor={(c) => c.id} pagingEnabled showsVerticalScrollIndicator={false} extraData={`${v.open?.id}${tall}`} initialNumToRender={2} windowSize={3}
      renderItem={({ item: c }) => (
        <View style={{ height: tall }} className="justify-end bg-ink">
          <Image source={imageSource(c.photo)} resizeMode="cover" className="absolute inset-0 h-full w-full opacity-70" />
          {c.video ? <Pressable role="button" accessibilityLabel={`${t('Play')}: ${c.title}`} onPress={() => v.play(c.id)} className="absolute left-0 right-0 top-1/3 items-center"><View className="h-20 w-20 items-center justify-center rounded-pill bg-on-ink"><Icon name="play" size={34} color="ink" filled /></View></Pressable> : null}
          <View className="gap-s2 bg-ink/80 p-s4">
            <Text className="text-xl font-extrabold text-on-ink">{c.title}</Text>
            <Text className="text-sm text-on-ink">{v.open?.id === c.id ? t('Playing a sample. The real clip comes with the video service.') : c.text}</Text>
            <Text className="text-xs text-on-ink">{[c.kind, c.place, c.language, c.length].filter(Boolean).join(' · ')}{'\n'}{t('From {source}, {date}', { source: c.source, date: c.date })}</Text>
            {c.to ? (
              <View className="flex-row gap-s3">
                <View className="flex-1"><Button label={t('See this land')} onPress={() => v.go(c)} /></View>
                <Pressable role="button" aria-selected={v.saved(c)} accessibilityLabel={t(v.saved(c) ? 'Remove from saved' : 'Save this land')} onPress={() => v.save(c)} className="h-[52px] w-[52px] items-center justify-center rounded-pill bg-on-ink"><Icon name="heart" color="danger" filled={v.saved(c)} /></Pressable>
              </View>
            ) : null}
          </View>
        </View>
      )} />
  )
}
