/**
 * config/imagery.ts — site-wide photography, one picture per place, chosen to match the copy beside it.
 * Photos: Unsplash (Unsplash License — free for commercial use, attribution not required; credited below anyway).
 * Listing photos and the map base stay USDA NAIP aerial imagery (public domain) because they show land from above.
 * TODO(real): swap for BhoomiPe's own photography of Odisha land, owners and the verification team.
 */
export const imagery = {
  hero: 'images/hero.jpg',
  band: 'images/band.jpg',
  mapBase: 'images/map-base.jpg',
  login: 'images/login.jpg',
  dashboardBanner: 'images/dashboard-banner.jpg',
  /** Same order as S.home.pillars: verified people, honest maps, reviewed documents, people decide. */
  pillars: ['images/pillar-verified.jpg', 'images/pillar-maps.jpg', 'images/pillar-documents.jpg', 'images/pillar-people.jpg'],
  /** Same order as S.home.journeys: buy, sell, broker. */
  journeys: ['images/journey-buy.jpg', 'images/journey-sell.jpg', 'images/journey-broker.jpg'],
  /** Shown for a listing that has no approved photo yet. */
  listingFallback: ['images/farm-1-thumb.jpg', 'images/farm-2-thumb.jpg', 'images/farm-3-thumb.jpg', 'images/farm-4-thumb.jpg'],
} as const

/** Photo credits (photographer handle on Unsplash and the photo page). */
export const imageCredits = [
  { file: 'hero.jpg', by: '@nandhukumarndd', url: 'https://unsplash.com/photos/03JtNfCubFw' },
  { file: 'band.jpg', by: '@chrysanthemum_', url: 'https://unsplash.com/photos/SrKgSiAtRNE' },
  { file: 'login.jpg', by: '@declansun', url: 'https://unsplash.com/photos/wnIeCBJfUYM' },
  { file: 'dashboard-banner.jpg', by: '@unstable_affliction', url: 'https://unsplash.com/photos/hqnUYXsN5oY' },
  { file: 'pillar-verified.jpg', by: '@yashzucced', url: 'https://unsplash.com/photos/FWEVwGolqGQ' },
  { file: 'pillar-maps.jpg', by: '@meraz123', url: 'https://unsplash.com/photos/OIZPlqDEbPM' },
  { file: 'pillar-documents.jpg', by: '@jakubzerdzicki', url: 'https://unsplash.com/photos/QI6NLgN5XnM' },
  { file: 'pillar-people.jpg', by: '@minakko', url: 'https://unsplash.com/photos/wR56AUlEsE4' },
  { file: 'journey-buy.jpg', by: '@lulusphotography', url: 'https://unsplash.com/photos/ZWbBxZ6zTwM' },
  { file: 'journey-sell.jpg', by: '@saikirankesari', url: 'https://unsplash.com/photos/zSn8VuwV7Kg' },
  { file: 'journey-broker.jpg', by: '@minaslens', url: 'https://unsplash.com/photos/Mqc-m8kgxkg' },
] as const
