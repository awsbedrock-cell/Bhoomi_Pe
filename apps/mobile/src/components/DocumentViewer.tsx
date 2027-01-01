import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { useViewer } from '@shared/view/parts'
import { BODY, H2, SMALL, STRONG } from '@mobile/lib/look'
import Icon from './Icon'

/** One page of paper with the reader's name over it. */
export default function DocumentViewer(p: BlockProps) {
  const d = useViewer(p)
  if (!d.open) return <View className="items-center gap-s3 rounded-lg bg-muted p-s8"><Icon name="shield" size={32} color="contentSubtle" /><Text className={`${BODY} text-center`}>{d.why}</Text></View>
  return (
    <View className="gap-s3">
      {d.left ? <Text className={STRONG}>{d.left}</Text> : null}
      <View testID="doc-viewer" className="min-h-[480px] gap-s2 overflow-hidden rounded-lg border border-border bg-surface-raised p-s6">
        <Text accessibilityRole="header" className={H2}>{d.title}</Text>
        <Text className={SMALL}>{d.land}</Text>
        <Text className={SMALL}>{d.placeholder}</Text>
        {Array.from({ length: 9 }, (_, i) => <View key={i} className={`mt-s2 h-3 rounded-sm bg-muted ${i % 3 === 2 ? 'w-2/3' : 'w-full'}`} />)}
        <View pointerEvents="none" className="absolute inset-0 justify-around">{[0, 1, 2].map((i) => <Text key={i} style={{ transform: [{ rotate: '-20deg' }] }} className="text-center text-base font-bold text-danger opacity-50">{d.mark}</Text>)}</View>
      </View>
      <Text className={SMALL}>{d.rule}</Text>
    </View>
  )
}
