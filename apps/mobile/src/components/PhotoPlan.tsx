import { Image, Pressable, ScrollView, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { usePhotoPlan } from '@shared/view/land'
import { imageSource } from '@mobile/lib/images'
import { GOOD, H2, SMALL, STRONG } from '@mobile/lib/look'
import Button from './Button'
import Icon from './Icon'

export default function PhotoPlan(p: BlockProps) {
  const v = usePhotoPlan(p)
  if (v.hidden) return null
  return (
    <View className="gap-s3">
      <Text accessibilityRole="header" className={H2}>{v.title}</Text>
      <Text className={SMALL}>{v.text}</Text>
      {v.before.length ? (
        <View className="gap-s2">
          <Text className={STRONG}>{t('From the visits before')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-s2">
            {v.before.map((x) => <Image key={x.slice(-40)} source={imageSource(x)} accessibilityLabel={t('A photo from a visit before')} className="h-24 w-32 rounded-md bg-muted" />)}
          </ScrollView>
        </View>
      ) : null}
      {v.slots.map((s) => (
        <View key={s.view} className="gap-s2 rounded-lg border-2 border-border bg-surface-raised p-s3">
          <Pressable testID={`photo-${s.view}`} role="button" accessibilityLabel={`${s.label}. ${t(s.photos.length ? 'Add another photo' : 'Add a photo')}`} onPress={() => void v.add(s.view)} className="min-h-[56px] flex-row items-center gap-s3">
            <View className={`h-12 w-12 items-center justify-center rounded-pill ${s.photos.length ? 'bg-success-soft' : 'bg-primary-soft'}`}><Icon name={s.photos.length ? 'check' : 'sell'} color={s.photos.length ? 'success' : 'primaryStrong'} /></View>
            <View className="flex-1"><Text className={STRONG}>{s.label}</Text><Text className={SMALL}>{t(s.photos.length ? 'Add another photo' : 'Add a photo')}</Text></View>
          </Pressable>
          {s.photos.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-s2">
              {s.photos.map((x, i) => (
                <View key={`${x.src.slice(-20)}${i}`}>
                  <Image source={imageSource(x.src)} accessibilityLabel={x.caption} className="h-24 w-32 rounded-md bg-muted" />
                  {v.remove ? <Pressable role="button" accessibilityLabel={t('Remove this photo')} onPress={() => v.remove?.(x)} className="absolute right-0 top-0 h-11 w-11 items-center justify-center rounded-pill bg-surface-raised"><Icon name="close" size={18} /></Pressable> : null}
                </View>
              ))}
            </ScrollView>
          ) : null}
        </View>
      ))}
      <Button tone="ghost" icon="play" label={t('Add a short video')} onPress={() => void v.add('SURROUNDINGS', 'VIDEO')} />
      <Text className={SMALL}>{v.count}</Text>
      {v.message ? <Text role="status" className={GOOD}>{v.message}</Text> : null}
    </View>
  )
}
