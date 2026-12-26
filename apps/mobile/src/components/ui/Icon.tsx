/** Icon — the shared icon set (config/icons.ts) drawn with react-native-svg; colour from the generated theme. */
import Svg, { Path } from 'react-native-svg'
import { ICON_PATHS, type IconName } from '@shared/config/icons'
import { colors, type ColorName } from '../../theme/colors'

export type { IconName }

export function Icon({ name, size = 22, color = 'content', filled = false }: { name: IconName; size?: number; color?: ColorName; filled?: boolean }) {
  const c = colors[color]
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? c : 'none'} stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d={ICON_PATHS[name]} />
    </Svg>
  )
}
