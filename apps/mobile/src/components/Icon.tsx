import Svg, { Path } from 'react-native-svg'
import { ICON_PATHS, type IconName } from '@shared/config/icons'
import { colors, type ColorName } from '../theme/colors'

/** Icons by name from the shared set; the colour is a token name. */
export default function Icon({ name = 'check', size = 22, color = 'content', filled = false }: { name?: IconName | string; size?: number; color?: ColorName; filled?: boolean }) {
  const ink = colors[color]
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? ink : 'none'} stroke={ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><Path d={ICON_PATHS[name as IconName] ?? ICON_PATHS.check} /></Svg>
}
