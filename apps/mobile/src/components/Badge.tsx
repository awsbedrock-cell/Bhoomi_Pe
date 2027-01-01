import { Text, View } from 'react-native'
import type { Tone } from '@shared/config/statusTones'
import { INK, TONE } from '@mobile/lib/look'

/** A short status in its colour. */
export default function Badge({ text = '', tone = 'info' }: { text?: string; tone?: Tone }) {
  return <View className={`self-start rounded-pill px-s3 py-1 ${TONE[tone]}`}><Text className={`text-xs font-bold ${INK[tone]}`}>{text}</Text></View>
}
