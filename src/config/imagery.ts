/**
 * config/imagery.ts — site-wide imagery. Real aerial photographs from the USDA National Agriculture
 * Imagery Program (NAIP, public domain), colour-graded to the brand's emerald palette, as stand-ins.
 * TODO(real): swap for licensed photography of Odisha and a real map/tile provider.
 */
export const imagery = {
  hero: 'images/hero.jpg',
  band: 'images/green-band.jpg',
  mapBase: 'images/map-base.jpg',
  login: 'images/green-tall.jpg',
  dashboardBanner: 'images/dashboard-banner.jpg',
  pillars: ['images/green-1.jpg', 'images/green-2.jpg', 'images/green-3.jpg', 'images/green-5.jpg'],
  journeys: ['images/green-4.jpg', 'images/green-wood.jpg', 'images/green-3.jpg'],
} as const
