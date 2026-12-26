/**
 * lib/images.ts — shared data names pictures by path ("images/farm-1.jpg", see config/imagery.ts and mediaAsset rows);
 * native apps bundle them, so this maps each path to its bundled asset. Unknown paths (uploaded photos) pass through as URIs.
 */
import type { ImageSourcePropType } from 'react-native'

const BUNDLED: Record<string, ImageSourcePropType> = {
  'images/band.jpg': require('../../assets/images/band.jpg'),
  'images/commercial-1-thumb.jpg': require('../../assets/images/commercial-1-thumb.jpg'),
  'images/commercial-1.jpg': require('../../assets/images/commercial-1.jpg'),
  'images/dashboard-banner.jpg': require('../../assets/images/dashboard-banner.jpg'),
  'images/farm-1-thumb.jpg': require('../../assets/images/farm-1-thumb.jpg'),
  'images/farm-1.jpg': require('../../assets/images/farm-1.jpg'),
  'images/farm-2-thumb.jpg': require('../../assets/images/farm-2-thumb.jpg'),
  'images/farm-2.jpg': require('../../assets/images/farm-2.jpg'),
  'images/farm-3-thumb.jpg': require('../../assets/images/farm-3-thumb.jpg'),
  'images/farm-3.jpg': require('../../assets/images/farm-3.jpg'),
  'images/farm-4-thumb.jpg': require('../../assets/images/farm-4-thumb.jpg'),
  'images/farm-4.jpg': require('../../assets/images/farm-4.jpg'),
  'images/hero.jpg': require('../../assets/images/hero.jpg'),
  'images/journey-broker.jpg': require('../../assets/images/journey-broker.jpg'),
  'images/journey-buy.jpg': require('../../assets/images/journey-buy.jpg'),
  'images/journey-sell.jpg': require('../../assets/images/journey-sell.jpg'),
  'images/login.jpg': require('../../assets/images/login.jpg'),
  'images/map-base.jpg': require('../../assets/images/map-base.jpg'),
  'images/pillar-documents.jpg': require('../../assets/images/pillar-documents.jpg'),
  'images/pillar-maps.jpg': require('../../assets/images/pillar-maps.jpg'),
  'images/pillar-people.jpg': require('../../assets/images/pillar-people.jpg'),
  'images/pillar-verified.jpg': require('../../assets/images/pillar-verified.jpg'),
  'images/urban-1-thumb.jpg': require('../../assets/images/urban-1-thumb.jpg'),
  'images/urban-1.jpg': require('../../assets/images/urban-1.jpg'),
  'images/wooded-1-thumb.jpg': require('../../assets/images/wooded-1-thumb.jpg'),
  'images/wooded-1.jpg': require('../../assets/images/wooded-1.jpg'),
}

export function imageSource(path: unknown): ImageSourcePropType | undefined {
  const p = String(path ?? '').replace(/^\.?\//, '')
  if (!p) return undefined
  return BUNDLED[p] ?? { uri: p }
}

export const BUNDLED_IMAGE_PATHS = Object.keys(BUNDLED)
