import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useHeader } from '@shared/view/parts'
import { useBar } from '@mobile/lib/frame'
import { SMALL } from '@mobile/lib/look'
import Badge from './Badge'
import Button from './Button'

/** The title sits in the bar at the top; here is what belongs under it. */
export default function PageHeader(p: BlockProps) {
  const h = useHeader(p)
  useBar(h.title, h.back || null, Boolean(h.language), !h.hidden)
  if (h.hidden || !(h.progress || h.eyebrow || h.status || h.text || h.actions.steps.length || h.actions.message)) return null
  return (
    <View className="gap-s3">
      {h.progress ? (
        <View className="gap-s1" accessibilityLabel={t('Step {n} of {total}', { n: h.progress.at, total: h.progress.of })}>
          <View className="flex-row gap-1">{Array.from({ length: h.progress.of }, (_, i) => <View key={i} className={`h-1.5 flex-1 rounded-pill ${i < (h.progress?.at ?? 0) ? 'bg-accent' : 'bg-border'}`} />)}</View>
          <Text className="text-xs font-bold text-content-subtle">{t('Step {n} of {total}', { n: h.progress.at, total: h.progress.of })}</Text>
        </View>
      ) : null}
      {h.eyebrow ? <Text className="text-sm font-bold text-accent-ink">{h.eyebrow}</Text> : null}
      {h.status ? <Badge {...h.status} /> : null}
      {h.text ? <Text className={SMALL}>{h.text}</Text> : null}
      <Button steps={h.actions} />
    </View>
  )
}
