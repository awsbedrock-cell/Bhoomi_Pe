import { Image, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { brand } from '@shared/config/brand'
import { useSplash } from '@shared/view/parts'
import { imageSource } from '@mobile/lib/images'
import { BODY } from '@mobile/lib/look'
import Button from './Button'
import LanguageChoice from './LanguageChoice'

export default function BrandSplash(p: BlockProps) {
  const b = useSplash(p)
  return (
    <View className="gap-s6">
      <Image source={imageSource(b.photo)} accessibilityIgnoresInvertColors resizeMode="cover" className="h-72 w-full rounded-lg bg-muted" />
      <View className="items-center gap-s2">
        <Text accessibilityRole="header" accessibilityLabel={b.name} className="text-4xl font-extrabold"><Text className="text-logo-blue">{brand.wordmark[0]}</Text><Text className="text-accent-ink">{brand.wordmark[1]}</Text></Text>
        <Text className={`${BODY} text-center`}>{b.line}</Text>
      </View>
      <LanguageChoice />
      <Button steps={b.actions} />
    </View>
  )
}
