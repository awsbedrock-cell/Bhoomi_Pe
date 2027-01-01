import { useState } from 'react'
import { Image, ScrollView, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useGallery } from '@shared/view/land'
import { imageSource } from '@mobile/lib/images'
import { H2, SMALL } from '@mobile/lib/look'

/** Swipe through the photos. */
export default function PhotoGallery(p: BlockProps) {
  const g = useGallery(p)
  const [wide, setWide] = useState(328)
  const [at, setAt] = useState(0)
  const now = g.photos[Math.min(at, g.photos.length - 1)]
  return (
    <View accessibilityLabel={g.title || t('Photos')} className="gap-s2" onLayout={(e) => setWide(Math.round(e.nativeEvent.layout.width) || 328)}>
      {g.title ? <Text accessibilityRole="header" className={H2}>{g.title}</Text> : null}
      {now ? (
        <>
          <View className="overflow-hidden rounded-lg">
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={100} onScroll={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / wide))}>
              {g.photos.map((x) => <Image key={x.id} source={imageSource(x.src)} accessibilityLabel={x.caption} resizeMode="cover" style={{ width: wide, height: 260 }} />)}
            </ScrollView>
            <View className="absolute bottom-2 right-2 rounded-pill bg-overlay/60 px-s3 py-1"><Text className="text-xs font-bold text-on-primary">{at + 1} / {g.photos.length}</Text></View>
          </View>
          <Text className={SMALL}>{now.caption}{'\n'}{now.note} · {now.place}</Text>
        </>
      ) : <Text className={`${SMALL} rounded-lg bg-muted p-s6 text-center`}>{g.empty}</Text>}
    </View>
  )
}
