/**
 * config/imagery.ts — site-wide photography, one picture per place, chosen to match the copy beside it and the PRDs'
 * audience: rural and peri-urban land in India, low-digital owners, local brokers, families buying land.
 * Photos: Unsplash (Unsplash License — free for commercial use, attribution not required; credited below anyway).
 * Listing photos and the map base stay USDA NAIP aerial imagery (public domain) because they show land from above.
 * TODO(real): swap for BhoomiPe's own photography of its Phase 1 districts, owners, brokers and verification team.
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

/** Photo credits (photographer handle on Unsplash, the photo page, and where it was taken when the page says). */
export const imageCredits = [
  { file: 'hero.jpg', by: '@nandhukumarndd', url: 'https://unsplash.com/photos/03JtNfCubFw', place: 'Hampi, Karnataka' },
  { file: 'band.jpg', by: '@chrysanthemum_', url: 'https://unsplash.com/photos/SrKgSiAtRNE', place: 'Hampi, Karnataka' },
  { file: 'login.jpg', by: '@jsensarma', url: 'https://unsplash.com/photos/V6_hi3GXIF0', place: 'Chikmagalur, Karnataka' },
  { file: 'dashboard-banner.jpg', by: '@solaticace', url: 'https://unsplash.com/photos/JJyrAO26Hmo', place: 'rural India' },
  { file: 'pillar-verified.jpg', by: '@yashzucced', url: 'https://unsplash.com/photos/FWEVwGolqGQ', place: 'Lucknow, Uttar Pradesh' },
  { file: 'pillar-maps.jpg', by: '@meraz123', url: 'https://unsplash.com/photos/OIZPlqDEbPM', place: '' },
  { file: 'pillar-documents.jpg', by: '@jakubzerdzicki', url: 'https://unsplash.com/photos/QI6NLgN5XnM', place: '' },
  { file: 'pillar-people.jpg', by: '@smartworkscoworking', url: 'https://unsplash.com/photos/cW4lLTavU80', place: 'Bengaluru' },
  { file: 'journey-buy.jpg', by: '@suicide_chewbacca', url: 'https://unsplash.com/photos/GmDVGjqeVEk', place: 'India' },
  { file: 'journey-sell.jpg', by: '@saikirankesari', url: 'https://unsplash.com/photos/zSn8VuwV7Kg', place: 'India' },
  { file: 'journey-broker.jpg', by: '@marwan15', url: 'https://unsplash.com/photos/uur8WascC1o', place: 'India' },
] as const
