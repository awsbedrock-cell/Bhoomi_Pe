import { Image, Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { nav } from '@shared/lib/nav'
import { useMatches } from '@shared/view/parts'
import { imageSource } from '@mobile/lib/images'
import { GOOD, SMALL, STRONG } from '@mobile/lib/look'
import Badge from './Badge'
import Button from './Button'
import Card from './Card'
import EmptyState from './EmptyState'
import Field from './Field'

export default function MatchList(p: BlockProps) {
  const m = useMatches(p)
  return (
    <View className="gap-s4">
      {m.options.length ? <Card><Field field={{ key: 'buyer', label: t('Which buyer?'), input: 'select', options: m.options, required: true }} value={m.picked} onChange={(v) => m.pick(String(v))} />{m.wish.map((w) => <View key={w.label} className="flex-row justify-between gap-s3 pt-s2"><Text className={SMALL}>{w.label}</Text><Text className="shrink text-right text-sm font-semibold text-content">{w.value}</Text></View>)}</Card> : null}
      {m.message ? <Text role="status" className={GOOD}>{m.message}</Text> : null}
      {m.items.map(({ card, marked, why, mark }) => (
        <View key={card.id} className="overflow-hidden rounded-lg border border-border bg-surface-raised">
          <Pressable role="link" accessibilityLabel={card.title} onPress={() => nav.go(card.to)}><Image source={imageSource(card.photo)} resizeMode="cover" className="h-36 w-full" /></Pressable>
          <View className="gap-s2 p-s4"><Text className={STRONG}>{card.title}</Text><Text className={SMALL}>{card.price} · {card.size}</Text><Text className="text-base text-success">{t('Fits: {why}', { why })}</Text>{marked ? <Badge tone="success" text={t('Marked')} /> : <Button tone="secondary" label={t('Mark as a match')} onPress={mark} />}</View>
        </View>
      ))}
      {m.items.length ? null : <EmptyState title="No match yet" text={m.empty} />}
    </View>
  )
}
