/**
 * config/imagery.ts — site-wide imagery (hero, map base). Real aerial photographs from the
 * USDA National Agriculture Imagery Program (NAIP, public domain) as stand-ins.
 * TODO(real): swap for licensed photography of Odisha and a real map/tile provider.
 */
export const imagery = {
  hero: 'images/hero.jpg',
  mapBase: 'images/map-base.jpg',
} as const
