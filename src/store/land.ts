/** store/land.ts — the "list your land" form: what its pages collect, and the listing made from it. */
import { LAND_SIZE_UNITS } from '../data/listing'
import { humanize } from '../lib/format'
import { db } from './store'
import type { Ctx, Values } from '../view/types'

export const LISTING_DRAFT = 'land'
export type DraftPhoto = { src: string; view: string; caption: string; kind: 'PHOTO' | 'VIDEO'; geoLat: number | null; geoLng: number | null }
const s = (v: unknown) => (v == null ? '' : String(v))

/** What a listing needs before it can go to review. The plot number is asked before it goes live, not here. */
export function missingInDraft(d: Values): string[] {
  const list = (d.declaredDocuments as string[] | undefined) ?? []
  return [!d.propertyType && 'land type', !d.locationText && d.mapX == null && 'place', !d.district && 'district', !(Number(d.landSizeValue) > 0) && 'size', d.priceMode === 'EXACT' && !d.askingPriceInr && 'price', d.priceMode === 'RANGE' && (!d.priceMin || !d.priceMax) && 'price', !list.includes('ROR') && 'ROR'].filter(Boolean) as string[]
}
export function recordOfDraft(d: Values, ctx: Ctx): Values {
  const broker = Boolean(ctx.user.brokerId)
  const geo = db.get('geography', s(d.district))
  const unit = s(d.landSizeUnit) || LAND_SIZE_UNITS[0]
  const mode = s(d.priceMode) || 'EXACT'
  const place = s(d.village) || s(d.locationText) || s(geo?.name)
  const low = Number(d.priceMin) || null
  const high = Number(d.priceMax) || null
  return {
    sellerId: ctx.user.sellerId, brokerId: ctx.user.brokerId, submittedByUserId: ctx.user.id, source: 'SELF_SERVE', status: 'DRAFT', listingId: '',
    submitterRole: broker ? 'BROKER' : d.own === 'OTHER' ? 'REPRESENTATIVE' : s(db.get('seller', ctx.user.sellerId)?.role) || 'OWNER', propertyType: d.propertyType,
    title: s(d.title) || `${s(d.landSizeValue)} ${humanize(unit).toLowerCase()} ${humanize(d.propertyType).toLowerCase()}, ${place}`.slice(0, 120),
    district: d.district, taluka: s(d.taluka), village: s(d.village), locationText: s(d.locationText), geoLat: d.geoLat ?? null, geoLng: d.geoLng ?? null, mapX: d.mapX ?? geo?.mapX ?? 50, mapY: d.mapY ?? geo?.mapY ?? 50,
    landSizeValue: Number(d.landSizeValue), landSizeUnit: unit, language: 'EN', priceMode: mode, priceVisible: mode !== 'ON_REQUEST', askingPriceInr: mode === 'RANGE' ? low : Number(d.askingPriceInr) || null, priceMin: mode === 'RANGE' ? low : null, priceMax: mode === 'RANGE' ? high : null,
    roadAccess: d.roadType !== 'NONE', roadType: s(d.roadType) || 'KACHA', landmark: s(d.landmark), nearestTownName: s(geo?.name), nearestTownKm: null, plotRefs: s(d.plotRefs), declaredDocuments: d.declaredDocuments ?? [], description: s(d.description), termsAccepted: d.termsAccepted === true,
    highRisk: d.disputed === 'YES', duplicateFlag: false, isAppeal: false, infoRequestCount: 0, appealCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', submittedAt: '', verifiedAt: '',
  }
}
