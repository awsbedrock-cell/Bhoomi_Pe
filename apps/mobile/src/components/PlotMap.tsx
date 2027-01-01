import { useState } from 'react'
import { Image as Picture, Text, View } from 'react-native'
import Svg, { Circle, G, Image, Polygon, Rect, Text as Word } from 'react-native-svg'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { usePlotMap } from '@shared/view/land'
import { imageSource } from '@mobile/lib/images'
import { H2, SMALL, STRONG } from '@mobile/lib/look'
import { colors } from '../theme/colors'
import Button from './Button'

/** The map with the plots; a pin is a wide target for the thumb. */
export default function PlotMap(p: BlockProps) {
  const m = usePlotMap(p)
  const [broken, setBroken] = useState(false)
  const { x, y, w, h } = m.box
  const k = m.unit
  const mark = { solid: 'h-3 w-4 border border-accent bg-accent', dashed: 'h-3 w-4 border border-accent bg-surface-raised', pin: 'h-3 w-3 rounded-pill bg-accent' }
  return (
    <View className="overflow-hidden rounded-lg border border-border bg-surface-raised">
      {m.title ? <Text accessibilityRole="header" className={`${H2} p-s4`}>{m.title}</Text> : null}
      <View accessibilityLabel={m.words} className={p.tall ? 'h-[420px]' : 'h-64'}>
        <Svg width="100%" height="100%" viewBox={`${x} ${y} ${w} ${h}`} preserveAspectRatio="xMidYMid slice">
          <Image href={imageSource(m.base) as never} x={x - w} y={y - h} width={w * 3} height={h * 3} preserveAspectRatio="xMidYMid slice" />
          <Rect x={x - w} y={y - h} width={w * 3} height={h * 3} fill={colors.overlay} fillOpacity={0.3} />
          {m.names.map((d) => <Word key={d.id} x={d.x} y={d.y - 4.5 * k} textAnchor="middle" fontSize={4 * k} fontWeight="bold" fill={colors.onInk}>{d.name}</Word>)}
          {m.pins.map((pin) => (
            <G key={pin.id} testID={`pin-${pin.id}`} accessibilityLabel={pin.label} onPress={pin.to ? () => m.tap(pin) : undefined}>
              {pin.polygon ? <Polygon points={pin.polygon} fill={colors.accent} fillOpacity={pin.focus ? 0.35 : 0.2} stroke={colors.accent} strokeWidth={(pin.focus ? 0.8 : 0.5) * k} strokeDasharray={pin.dashed ? `${1.5 * k} ${k}` : undefined} /> : null}
              <Circle cx={pin.x} cy={pin.y} r={6 * k} fill={colors.overlay} fillOpacity={0} />
              <Circle cx={pin.x} cy={pin.y} r={(pin.focus ? 2.6 : 2) * k} strokeWidth={0.6 * k} fill={pin.focus ? colors.accent : colors.onInk} stroke={pin.focus ? colors.onInk : colors.ink} />
            </G>
          ))}
        </Svg>
      </View>
      <View className="gap-s2 p-s4">
        {/* The drawing does not say when its picture fails, so a hidden one is loaded beside it. */}
        <Picture source={imageSource(m.base)} onError={() => setBroken(true)} accessibilityElementsHidden className="absolute h-px w-px opacity-0" />
        {broken ? <Text accessibilityRole="alert" className="rounded-md bg-warning-soft p-s3 text-sm text-content">{t('The map picture could not load. The place is described here in words.')}</Text> : null}
        <Text className={STRONG}>{m.words}</Text>
        {m.label ? <Text className={SMALL}>{m.label}</Text> : null}
        {m.warning ? <Text className="rounded-md bg-warning-soft p-s3 text-sm text-content">{m.warning}</Text> : null}
        {m.legend.map((l) => <View key={l.kind} className="flex-row items-center gap-s2"><View className={mark[l.kind]} /><Text className={SMALL}>{l.text}</Text></View>)}
        <Text className="text-xs text-content-subtle">{m.note}</Text>
        {m.more ? <Button tone="secondary" icon="map" label={t('Open the big map')} to={m.more} /> : null}
      </View>
    </View>
  )
}
