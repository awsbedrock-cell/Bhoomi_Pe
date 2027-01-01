import { Image, Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useListingCards } from '@shared/view/land'
import { imageSource } from '@mobile/lib/images'
import { H2, SMALL } from '@mobile/lib/look'
import Badge from './Badge'
import Button from './Button'
import EmptyState from './EmptyState'
import Icon from './Icon'

/** Photo cards, one under the other. */
export default function ListingCards(p: BlockProps) {
  const v = useListingCards(p)
  return (
    <View className="gap-s4">
      {v.title || v.count ? <View className="flex-row items-end justify-between gap-s3">{v.title ? <Text accessibilityRole="header" className={`${H2} flex-1`}>{v.title}</Text> : null}<Text className={SMALL}>{v.count}</Text></View> : null}
      {v.problem ? <Text accessibilityRole="alert" className="rounded-md bg-danger-soft p-s3 text-sm font-semibold text-danger">{v.problem}</Text> : null}
      {v.cards.map((c) => (
        <View key={c.id} className="overflow-hidden rounded-lg border border-border bg-surface-raised">
          <Pressable testID={`listing-${c.id}`} role="link" accessibilityLabel={`${c.title}. ${c.price}`} onPress={() => v.open(c)}>
            <Image source={imageSource(c.photo)} resizeMode="cover" className="h-48 w-full bg-muted" />
            <View className="gap-s1 p-s4">
              <Text className="text-xl font-extrabold text-content">{c.price}</Text>
              <Text className="text-base font-bold text-content">{c.title}</Text>
              <Text className={SMALL}>{c.place}</Text>
              <Text className={SMALL}>{c.size} · {c.kind}</Text>
              {c.note ? <Text className="text-sm font-semibold text-warning">{c.note}</Text> : null}
              <View className="mt-s1 flex-row flex-wrap gap-s2">{c.badges.map((b, i) => <Badge key={b} text={b} tone={i === 0 ? 'success' : 'neutral'} />)}</View>
            </View>
          </Pressable>
          {v.canSave ? <Pressable role="button" aria-selected={c.saved} accessibilityLabel={t(c.saved ? 'Remove from saved' : 'Save this land')} onPress={() => v.toggle(c.id)} className="absolute right-3 top-3 h-12 w-12 items-center justify-center rounded-pill bg-surface-raised"><Icon name="heart" filled={c.saved} color={c.saved ? 'danger' : 'content'} /></Pressable> : null}
        </View>
      ))}
      {v.cards.length ? null : <EmptyState title={v.empty.title} text={v.empty.text} />}
      {v.more ? <Button tone="secondary" label={t('Show more')} onPress={v.more} /> : null}
    </View>
  )
}
