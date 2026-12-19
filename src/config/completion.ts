/**
 * config/completion.ts — what counts towards a listing's completion score, and how much (Land Listing Submission PD-006, PD-007).
 * Admin sets these in the real system. A high score never makes a listing live; admin review decides.
 * The ROR is the only required document; the EC is promoted most among the optional ones.
 */
export const COMPLETION_ITEMS = [
  { key: 'location', label: 'Location or map pin', points: 15 },
  { key: 'plotRefs', label: 'Revenue plot / khata number', points: 10 },
  { key: 'price', label: 'Asking price', points: 5 },
  { key: 'ROR', label: 'ROR (required to go live)', points: 25 },
  { key: 'ENCUMBRANCE_CERTIFICATE', label: 'Encumbrance certificate (EC)', points: 15 },
  { key: 'TITLE_DEED', label: 'Title deed', points: 6 },
  { key: 'SURVEY_SKETCH', label: 'Survey sketch', points: 6 },
  { key: 'MUTATION_RECORD', label: 'Mutation record', points: 6 },
  { key: 'KHATA', label: 'Khata', points: 6 },
  { key: 'PATTA', label: 'Patta', points: 6 },
] as const

/** Buyer-facing label bands (Property Page PD-005). */
export const COMPLETION_BANDS = [
  { min: 80, label: 'Highly complete' },
  { min: 50, label: 'Mostly complete' },
  { min: 0, label: 'Basic details' },
] as const

type Rec = Record<string, unknown>

export function completionScore(listing: Rec, uploadedTypes: readonly string[] = []): { percent: number; missing: { label: string; points: number }[]; band: string } {
  const docs = new Set([...((listing.declaredDocuments as string[] | undefined) ?? []), ...uploadedTypes])
  const has = (key: string) =>
    key === 'location' ? Boolean(listing.locationText || listing.geoLat) : key === 'plotRefs' ? Boolean(listing.plotRefs) : key === 'price' ? Boolean(listing.askingPriceInr) : docs.has(key)
  const total = COMPLETION_ITEMS.reduce((a, i) => a + i.points, 0)
  const got = COMPLETION_ITEMS.filter((i) => has(i.key)).reduce((a, i) => a + i.points, 0)
  const percent = Math.round((got / total) * 100)
  const missing = COMPLETION_ITEMS.filter((i) => !has(i.key)).map((i) => ({ label: i.label, points: i.points })).sort((a, b) => b.points - a.points)
  const band = COMPLETION_BANDS.find((b) => percent >= b.min)?.label ?? ''
  return { percent, missing, band }
}
