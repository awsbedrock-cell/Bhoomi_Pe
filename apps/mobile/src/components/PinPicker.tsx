import { useState } from 'react'
import { Image, Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { usePin } from '@shared/view/land'
import { imageSource } from '@mobile/lib/images'
import { SMALL, STRONG } from '@mobile/lib/look'
import Icon from './Icon'

const PIN = 36
export default function PinPicker(p: BlockProps) {
  const v = usePin(p)
  const [box, setBox] = useState({ w: 328, h: 288 })
  if (v.hidden) return null
  return (
    <View className="gap-s2">
      <Text className={STRONG}>{v.title}</Text>
      <Pressable testID="pin-map" role="button" accessibilityLabel={`${v.title}. ${v.hint}`} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width || 328, h: e.nativeEvent.layout.height || 288 })} onPress={(e) => { const { locationX = box.w / 2, locationY = box.h / 2 } = e.nativeEvent; v.pick(Math.round((locationX / box.w) * 100), Math.round((locationY / box.h) * 100)) }} className="h-72 overflow-hidden rounded-lg bg-ink">
        <Image source={imageSource(v.base)} resizeMode="cover" className="h-full w-full" />
        {v.at ? <View pointerEvents="none" style={{ position: 'absolute', left: (v.at.x / 100) * box.w - PIN / 2, top: (v.at.y / 100) * box.h - PIN }}><Icon name="pin" size={PIN} color="accent" filled /></View> : null}
      </Pressable>
      <Text role="status" className={SMALL}>{v.message || v.hint}</Text>
    </View>
  )
}
