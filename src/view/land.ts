/** view/land.ts — land as people see it: filters, cards, photos, facts, map, papers and clips. */
import { useState } from 'react'
import { imagery } from '../config/imagery'
import { pinToPlace } from '../config/mapFrame'
import { MEDIA_VIEWS } from '../data/mediaAsset'
import { useDraft as useSaved, saveDraft } from '../store/draft'
import { device } from '../lib/device'
import { inr } from '../lib/format'
import { t } from '../lib/i18n'
import { api } from '../store/api'
import { photosOf, runHandler } from '../store/handlers'
import { LISTING_DRAFT, type DraftPhoto } from '../store/land'
import { db, derived } from '../store/store'
import { fieldsFor, useForm, type FormView } from './form'
import { dateText, isPicture, labelOf, titleOf, valueText, wordOf } from './text'
import { nav } from '../lib/nav'
import { settle } from './types'
import type { BlockProps, Ctx, Option, Row } from './types'

const ctxOf = (p: BlockProps) => p.ctx as Ctx
const s = (v: unknown) => (v == null ? '' : String(v))

// ── Price, size, place
export const priceText = (l: Row): string => (l.priceMode === 'RANGE' && l.priceVisible && l.priceMin && l.priceMax ? `${inr(l.priceMin)} – ${inr(l.priceMax)}` : t(derived('listing', l as never).priceDisplay))
export const sizeText = (l: Row): string => `${Number(l.landSizeValue).toLocaleString('en-IN')} ${wordOf(l.landSizeUnit).toLowerCase()}`
export const placeText = (l: Row): string => [l.locationText, db.get('geography', s(l.district))?.name].filter(Boolean).filter((x, i, a) => !i || !s(a[0]).includes(s(x))).map((x) => t(x)).join(', ')
/** The place in words for people who do not read maps: town, landmark and road (Map View PD-003). */
export const placeWords = (l: Row): string => [
  placeText(l), l.landmark ? t('near {place}', { place: t(l.landmark) }) : '',
  l.nearestTownName ? (Number(l.nearestTownKm) > 0 ? t('{km} km from {town}', { km: s(l.nearestTownKm), town: t(l.nearestTownName) }) : t('nearest town {town}', { town: t(l.nearestTownName) })) : '',
  l.roadAccess ? t('{type} road', { type: wordOf(l.roadType) }) : t('no road access yet'),
].filter(Boolean).join(' · ')
export const photoOf = (l: Row): string => {
  const m = db.all('mediaAsset').find((x) => x.listingId === l.id && x.reviewStatus === 'APPROVED' && x.mediaType !== 'VIDEO')
  return s(m?.thumbSrc || m?.src) || imagery.listingFallback[[...l.id].reduce((a, c) => a + c.charCodeAt(0), 0) % imagery.listingFallback.length]
}
const boundaryOf = (id: string) => db.all('boundaryGeometry').find((b) => b.listingId === id)
const boundaryState = (id: string): { text: string; treatment: string } => {
  const b = boundaryOf(id)
  const d = b ? derived('boundaryGeometry', b) : {}
  return { text: t(d.confidenceLabel && d.displayTreatment !== 'NO_BOUNDARY' ? d.confidenceLabel : 'Boundary Pending'), treatment: s(d.displayTreatment) || 'NO_BOUNDARY' }
}

// ── Filters, shared by the filters, the cards and the map of one page
const FILTERS = 'filters'
const LAND_TYPES = ['AGRICULTURAL_LAND', 'RESIDENTIAL_PLOT', 'COMMERCIAL_PLOT', 'FARMHOUSE_LAND', 'INDUSTRIAL_LAND', 'MIXED_USE_LAND']
const ACRES: Record<string, number> = { ACRE: 1, DECIMAL: 0.01, CENT: 0.01, GUNTHA: 0.025, SQ_FT: 1 / 43560, SQFT: 1 / 43560, HECTARE: 2.471 }
export const acresOf = (l: Row): number => Number(l.landSizeValue) * (ACRES[s(l.landSizeUnit)] ?? 1)
export type Filters = { place: string; type: string; min: string; max: string; size: string; sort: string }
const NO_FILTERS: Filters = { place: '', type: '', min: '', max: '', size: '', sort: 'new' }
const SIZES: { value: string; label: string; from: number; to: number }[] = [{ value: 's', label: 'Up to half an acre', from: 0, to: 0.5 }, { value: 'm', label: 'Half to 2 acres', from: 0.5, to: 2 }, { value: 'l', label: 'More than 2 acres', from: 2, to: 1e9 }]
/** Negative or reversed budgets are refused instead of showing nothing (Search FR-002). */
export function filterErrors(f: Filters): { min?: string; max?: string } {
  const bad = (v: string) => v !== '' && !(Number(v) >= 0)
  return { min: bad(f.min) ? t('Enter a number that is zero or more.') : undefined, max: bad(f.max) ? t('Enter a number that is zero or more.') : f.min && f.max && Number(f.max) < Number(f.min) ? t('The highest price is below the lowest one.') : undefined }
}
const placeFits = (l: Row, place: string) => {
  const q = place.trim().toLowerCase()
  const names = [l.locationText, l.village, l.title, l.nearestTownName, l.listingId, db.get('geography', s(l.district))?.name, db.get('geography', s(l.taluka))?.name, db.get('geography', s(l.village))?.name]
  return !q || l.district === place || q.split(/[\s,]+/).every((w) => names.some((n) => s(n).toLowerCase().includes(w)))
}
export function filterLand(rows: Row[], f: Filters): Row[] {
  const wrong = filterErrors(f)
  if (wrong.min || wrong.max) return []
  const size = SIZES.find((x) => x.value === f.size)
  const low = (l: Row) => Number(l.priceMode === 'RANGE' ? l.priceMin : l.askingPriceInr) || 0
  const high = (l: Row) => Number(l.priceMode === 'RANGE' ? l.priceMax : l.askingPriceInr) || 0
  // Land without a price on show stays in budget results, as "Price on Request" (Search US-002).
  const hidden = (l: Row) => !l.priceVisible || !low(l)
  return rows
    .filter((l) => placeFits(l, f.place) && (!f.type || l.propertyType === f.type) && (!size || (acresOf(l) > size.from && acresOf(l) <= size.to)))
    .filter((l) => hidden(l) || ((!f.min || high(l) >= Number(f.min)) && (!f.max || low(l) <= Number(f.max))))
    .sort((a, b) => (f.sort === 'low' ? Number(hidden(a)) - Number(hidden(b)) || low(a) - low(b) : f.sort === 'high' ? Number(hidden(a)) - Number(hidden(b)) || low(b) - low(a) : s(b.verifiedAt).localeCompare(s(a.verifiedAt))))
}
export const useFilters = (): Filters => ({ ...NO_FILTERS, ...(useSaved(FILTERS) as Partial<Filters>) })
const liveLand = () => api.list('listing', (l) => l.status === 'VERIFIED')
export function useListingFilters(p: BlockProps) {
  const ctx = ctxOf(p)
  const f = useFilters()
  const wrong = filterErrors(f)
  const count = filterLand(liveLand(), f).length
  const served = [...new Set(liveLand().map((l) => s(l.district)))]
  const places = api.list('geography', (g) => ['DISTRICT', 'TALUKA', 'VILLAGE'].includes(s(g.type)))
  const q = f.place.trim().toLowerCase()
  const note = (next: Filters) => api.create('searchEvent', { sessionId: ctx.user.sessionId, locationQuery: next.place, filters: { type: next.type, min: next.min, max: next.max, size: next.size }, resultCount: filterLand(liveLand(), next).length, isGuest: ctx.user.isGuest, timestamp: new Date().toISOString() })
  return {
    values: f, errors: wrong, count, compact: p.compact === true,
    set: (k: keyof Filters, v: string) => saveDraft(FILTERS, { ...f, [k]: v }),
    search: () => { note(f); if (p.to) nav.go(s(p.to)) },
    clear: () => saveDraft(FILTERS, NO_FILTERS), dirty: Boolean(f.place || f.type || f.min || f.max || f.size),
    hints: q.length > 1 ? places.filter((g) => s(g.name).toLowerCase().startsWith(q) && s(g.name).toLowerCase() !== q).slice(0, 5).map((g) => t(g.name)) : [],
    districts: [{ value: '', label: t('All places') }, ...api.list('geography', (g) => g.type === 'DISTRICT' && served.includes(g.id)).map((g) => ({ value: s(g.name), label: t(g.name) }))] as Option[],
    types: [{ value: '', label: t('Any type') }, ...LAND_TYPES.map((v) => ({ value: v, label: wordOf(v) }))] as Option[],
    sizes: [{ value: '', label: t('Any size') }, ...SIZES.map((x) => ({ value: x.value, label: t(x.label) }))] as Option[],
    sorts: [{ value: 'new', label: t('Newest first') }, { value: 'low', label: t('Price: low to high') }, { value: 'high', label: t('Price: high to low') }] as Option[],
  }
}
/** What to say when nothing is found: a place we do not serve is not the same as a place without land yet (Search US-001). */
export function nothingFound(f: Filters): { title: string; text: string } {
  const known = api.list('geography').some((g) => s(g.name).toLowerCase().includes(f.place.trim().toLowerCase()))
  return f.place && !known ? { title: t('We do not work in “{place}” yet', { place: f.place }), text: t('Leave your number and we will tell you when we come to your area.') } : { title: t('No verified land matches yet'), text: t('Change the price or the size, or leave your number and we will tell you.') }
}

// ── Cards
export type Card = { id: string; title: string; place: string; price: string; size: string; kind: string; photo: string; badges: string[]; gone: boolean; saved: boolean; to: string; note: string; row: Row }
export function cardOf(l: Row, ctx: Ctx, to = '/listings/{id}'): Card {
  const gone = l.status !== 'VERIFIED'
  const saved = db.all('savedListing').some((x) => x.listingId === l.id && !x.deletedAt && (ctx.user.id ? x.buyerId === ctx.user.id : x.sessionId === ctx.user.sessionId))
  const papers = db.all('listingDocument').filter((d) => d.listingId === l.id && d.reviewStatus === 'APPROVED').length
  return { id: l.id, row: l, title: t(l.title), place: placeText(l), price: priceText(l), size: sizeText(l), kind: wordOf(l.propertyType), photo: photoOf(l), gone, saved, note: gone ? t('No longer available') : '', badges: gone ? [] : [t('Verified'), boundaryState(l.id).text, ...(papers ? [t('{n} papers checked', { n: papers })] : [])], to: gone ? `/listings/${l.id}/unavailable` : to.replace('{id}', l.id) }
}
/** ListingCards: land, or records that point to land (`via`), newest first. `filtered` follows the filters of the page. */
export function useListingCards(p: BlockProps) {
  const ctx = ctxOf(p)
  const f = useFilters()
  const [shown, setShown] = useState(Number(p.max ?? 12))
  const [problem, setProblem] = useState('')
  const via = p.via as string | undefined
  const mine = (r: Row) => !p.mine || (!r.deletedAt && (ctx.user.id ? r.buyerId === ctx.user.id : r.sessionId === ctx.user.sessionId))
  const land = via ? p.rows.filter(mine).sort((a, b) => s(b.savedAt ?? b.createdAt).localeCompare(s(a.savedAt ?? a.createdAt))).map((r) => api.get('listing', s(r[via]))).filter((l): l is Row => Boolean(l)) : p.entity === 'listing' ? p.rows : liveLand()
  const rows = (p.filtered ? filterLand(land, f) : land).filter((l) => !p.skipOwn || l.id !== ctx.params.id)
  const empty = p.filtered ? nothingFound(f) : { title: t((p.empty as { title?: string })?.title ?? 'No land to show yet'), text: t((p.empty as { text?: string })?.text ?? '') }
  return {
    title: t(p.title ?? ''), cards: rows.slice(0, shown).map((l) => cardOf(l, ctx, p.to as string | undefined)), count: p.filtered ? t('{count} verified listings', { count: rows.length }) : '',
    more: rows.length > shown ? () => setShown((n) => n + 12) : null, empty, canSave: p.save !== false && !ctx.user.isStaff, problem,
    toggle: (id: string) => { setProblem(''); settle(runHandler('toggleSave', { values: { listingId: id }, ctx }), (o) => setProblem(o.ok ? '' : o.errors.map((x) => t(x)).join(' '))) },
    open: (c: Card) => { if (p.seen) api.create('listingImpressionEvent', { listingId: c.id, sessionId: ctx.user.sessionId, position: rows.findIndex((r) => r.id === c.id) + 1 }); nav.go(c.to) },
  }
}
export function useDeck(p: BlockProps) {
  const ctx = ctxOf(p)
  const f = useFilters()
  const rows = filterLand(liveLand(), f)
  const [at, setAt] = useState(0)
  const l = rows[at]
  const next = (save: boolean) => {
    if (!l) return
    api.create('listingImpressionEvent', { listingId: l.id, sessionId: ctx.user.sessionId, position: at + 1 })
    if (save && !cardOf(l, ctx).saved) runHandler('toggleSave', { values: { listingId: l.id }, ctx })
    setAt(at + 1)
  }
  return { card: l ? cardOf(l, ctx) : null, left: Math.max(0, rows.length - at), behind: rows[at + 1] ? photoOf(rows[at + 1]) : '', skip: () => next(false), save: () => next(true), open: () => l && nav.go(`/listings/${l.id}`), restart: () => setAt(0), empty: !rows.length }
}

// ── Photos and clips
export type Photo = { id: string; src: string; caption: string; note: string; place: string }
/** The land a part is about: the one in the address, or (`of: 'buyer'`) the last one this customer asked for. */
export function landOf(p: BlockProps, ctx: Ctx): Row | undefined {
  if (p.of !== 'buyer') return api.get('listing', ctx.params.id ?? '')
  const mobile = api.get('account', ctx.params.id ?? '')?.mobile
  const lead = api.list('buyerLead', (l) => Boolean(mobile) && l.mobile === mobile && Boolean(l.listingId)).sort((a, b) => s(b.createdAt).localeCompare(s(a.createdAt)))[0]
  return lead ? api.get('listing', s(lead.listingId)) : undefined
}
export function useGallery(p: BlockProps): { title: string; photos: Photo[]; empty: string } {
  const report = p.entity === 'fieldReportPhoto'
  return {
    title: t(p.title ?? ''), empty: t(p.empty ?? 'Photos are being reviewed.'),
    photos: (p.entity === 'listing' ? api.list('mediaAsset', (m) => m.listingId === (p.of ? landOf(p, ctxOf(p)) : p.rows[0])?.id && m.reviewStatus === 'APPROVED') : p.rows).filter((r) => r.mediaType !== 'VIDEO').map((r) => ({
      id: r.id, src: report ? (s(r.gcsPath).startsWith('gs:') ? imagery.listingFallback[0] : s(r.gcsPath)) : s(r.src).startsWith('upload-') ? s(r.thumbSrc) : s(r.src), caption: report ? t('Photo from the visit') : t(r.caption),
      note: dateText(r.capturedAt, true), place: r.geoLat != null && r.geoLng != null ? `${Number(r.geoLat).toFixed(4)}, ${Number(r.geoLng).toFixed(4)}` : t('no GPS place'),
    })),
  }
}
export type Clip = { id: string; title: string; text: string; kind: string; language: string; source: string; date: string; length: string; photo: string; to: string; video: boolean; place: string }
function clipOf(c: Row): Clip {
  const l = c.listingId ? api.get('listing', s(c.listingId)) : undefined
  return { id: c.id, title: t(c.title), text: t(c.description ?? ''), kind: wordOf(c.contentType), language: wordOf(c.language), source: t(c.sourceDescription || 'BhoomiPe team'), date: dateText(c.createdDate || c.publishedAt || c.createdAt), length: Number(c.durationSeconds) ? t('{n} s', { n: s(c.durationSeconds) }) : '', photo: l ? photoOf(l) : imagery.band, to: l ? `/listings/${l.id}` : '', video: Boolean(Number(c.durationSeconds)), place: l ? placeText(l) : '' }
}
export function useClips(p: BlockProps) {
  const ctx = ctxOf(p)
  const [openId, setOpen] = useState('')
  const want = useSaved('reels')
  const live = (c: Row) => c.status === 'PUBLISHED' && (!c.listingId || api.get('listing', s(c.listingId))?.status === 'VERIFIED')
  const listing = landOf(p, ctx)
  const rows = (p.feed ? p.rows.filter(live).sort((a, b) => Number(api.get('listing', s(b.listingId))?.district === want.district) - Number(api.get('listing', s(a.listingId))?.district === want.district)) : p.rows.filter((c) => live(c) && (c.listingId === listing?.id || (!c.listingId && [listing?.district, listing?.taluka, listing?.village].includes(s(c.geographyId))))))
  const clips = rows.map(clipOf)
  const open = clips.find((c) => c.id === openId) ?? null
  return {
    title: t(p.title ?? 'Walkthroughs and local clips'), clips, open, empty: t(p.feed ? 'No verified clips match yet.' : 'No walkthroughs published yet.'),
    play: (id: string) => { db.track('trust_content_played', { entityId: id }, ctx.user.role); setOpen(id) }, close: () => setOpen(''),
    saved: (c: Clip) => cardSaved(c, ctx), save: (c: Clip) => { const id = c.to.split('/').pop(); if (id) runHandler('toggleSave', { values: { listingId: id }, ctx }) }, go: (c: Clip) => c.to && nav.go(c.to),
  }
}
const cardSaved = (c: Clip, ctx: Ctx) => { const l = api.get('listing', c.to.split('/').pop() ?? ''); return l ? cardOf(l, ctx).saved : false }

// ── Facts
export function useFacts(p: BlockProps) {
  const l = p.of ? landOf(p, ctxOf(p)) : p.row ?? (p.entity === 'listing' ? p.rows[0] : api.get('listing', s(p.rows[0]?.listingId ?? p.rows[0]?.id)))
  if (!l) return null
  const d = derived('listing', l as never)
  const papers = db.all('listingDocument').filter((x) => x.listingId === l.id && x.reviewStatus === 'APPROVED').length
  const b = boundaryState(l.id)
  return {
    title: t(l.title), price: priceText(l), size: sizeText(l), place: placeWords(l), text: t(l.description ?? ''), compact: p.compact === true, code: s(l.listingId),
    verified: l.status === 'VERIFIED' ? t('Verified on {date}', { date: dateText(l.verifiedAt) }) : t('Not live now'),
    facts: [['Land type', wordOf(l.propertyType)], ['Size', sizeText(l)], ['Road', l.roadAccess ? wordOf(l.roadType) : t('None')], ['Landmark', t(l.landmark) || '—'], ['Boundary', b.text], ['Details', s(d.completeness) === 'Complete' ? t('Complete') : t(d.completeness)]].map(([label, value]) => ({ label: t(label), value })),
    checks: [[l.status === 'VERIFIED', t('Owner’s identity checked')], [l.status === 'VERIFIED', t('A person decided on this listing')], [b.treatment !== 'NO_BOUNDARY', b.text], [papers > 0, t('{n} papers checked', { n: papers })]].map(([ok, text]) => ({ ok: Boolean(ok), text: s(text) })),
    caution: t('BhoomiPe checks papers for completeness. This is not legal advice or a title guarantee. Ask your own lawyer before you pay.'),
  }
}

// ── Map
export type Pin = { id: string; x: number; y: number; label: string; to: string; polygon: string; dashed: boolean; focus: boolean }
const ASPECT = 1.6
export function usePlotMap(p: BlockProps) {
  const ctx = ctxOf(p)
  const f = useFilters()
  const one = p.row ?? (p.of ? api.get('listing', s(p.rows[0]?.listingId)) : undefined)
  const own = p.rows.map((r) => (p.entity === 'listing' ? r : api.get('listing', s(r.listingId)))).filter((l): l is Row => Boolean(l))
  const focusId = one?.id ?? (p.focus ? s(ctx.params.id) : '')
  const rows = p.filtered ? filterLand(liveLand(), f) : one ? [one] : own.filter((l, i) => own.findIndex((x) => x.id === l.id) === i)
  const pins: Pin[] = rows.map((l) => {
    const b = boundaryOf(l.id)
    const b2 = boundaryState(l.id)
    return { id: l.id, x: Number(l.mapX), y: Number(l.mapY), label: `${t(l.title)} · ${priceText(l)}`, to: p.link === false || l.status !== 'VERIFIED' ? '' : `/listings/${l.id}`, polygon: b2.treatment === 'NO_BOUNDARY' && !ctx.user.isStaff ? '' : s(b?.polygon).trim(), dashed: b2.treatment !== 'VERIFIED_SOLID' && !/SOLID/.test(b2.treatment), focus: l.id === focusId || rows.length === 1 }
  }).filter((x) => Number.isFinite(x.x) && Number.isFinite(x.y))
  const pts = pins.flatMap((x) => [[x.x, x.y], ...x.polygon.split(' ').filter(Boolean).map((q) => q.split(',').map(Number))])
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1])
  const PAD = 7
  const w = pts.length ? Math.max(pins.length <= 1 ? 16 : 28, Math.max(...xs) - Math.min(...xs) + PAD * 2, (Math.max(...ys) - Math.min(...ys) + PAD * 2) * ASPECT) : 100
  const h = w / ASPECT
  const cx = pts.length ? (Math.max(...xs) + Math.min(...xs)) / 2 : 50, cy = pts.length ? (Math.max(...ys) + Math.min(...ys)) / 2 : 50
  const only = rows.length === 1 ? rows[0] : undefined
  const state = only ? boundaryState(only.id) : null
  return {
    title: t(p.title ?? ''), pins, box: { x: cx - w / 2, y: cy - h / 2, w, h }, unit: w / 100, base: imagery.mapBase,
    names: api.list('geography', (g) => g.type === 'DISTRICT').map((g) => ({ id: g.id, name: t(g.name), x: Number(g.mapX), y: Number(g.mapY) })),
    words: only ? placeWords(only) : t('{count} plots on the map', { count: pins.length }), label: state?.text ?? '',
    warning: state?.treatment === 'NO_BOUNDARY' ? t('The pin is approximate. We show the plot line once our team has approved it.') : state && /DASH/.test(state.treatment) ? t('The dashed line is approximate. Check it on the land before you decide.') : '',
    legend: [{ kind: 'solid', text: t('Verified boundary') }, { kind: 'dashed', text: t('Approximate boundary') }, { kind: 'pin', text: t('Boundary pending (pin only)') }] as { kind: 'solid' | 'dashed' | 'pin'; text: string }[],
    more: p.more && only ? `/listings/${only.id}/map` : '', note: t('Sample map for the demo. The real satellite map comes with the map provider.'),
    tap: (pin: Pin) => { api.create('mapInteractionEvent', { eventType: 'PIN_OPENED', listingId: pin.id, sessionId: ctx.user.sessionId, confidenceLabel: boundaryState(pin.id).text, zoomLevel: 14, timestamp: new Date().toISOString() }); if (pin.to) nav.go(pin.to) },
  }
}
/** PinPicker: writes the place into the form of this page, or moves the pin of the record. */
export function usePin(p: BlockProps) {
  const ctx = ctxOf(p)
  const draft = useSaved(LISTING_DRAFT)
  const row = p.row ?? p.rows[0]
  const land = row && p.entity !== 'listing' ? api.get('listing', s(row.listingId)) : row
  const fresh = Boolean(p.step)
  const at = (fresh ? draft.pin : undefined) as { x: number; y: number } | undefined
  const [local, setLocal] = useState<{ x: number; y: number } | null>(null)
  const [message, setMessage] = useState('')
  const geo = db.get('geography', s(fresh ? draft.district : land?.district)) ?? db.all('geography').find((g) => g.type === 'DISTRICT')
  const centre = { lat: Number(geo?.lat ?? 20), lng: Number(geo?.lng ?? 85), mapX: Number(geo?.mapX ?? 50), mapY: Number(geo?.mapY ?? 50) }
  return {
    hidden: fresh && p.step !== ctx.params.step, at: at ?? local, base: imagery.mapBase, message,
    title: t(p.title ?? 'Drop a pin on the map'), hint: at ?? local ? t('Pin dropped. Tap again to move it.') : t('Tap where the land is.'),
    pick: (x: number, y: number) => {
      const place = pinToPlace(x, y, centre)
      if (fresh) return saveDraft(LISTING_DRAFT, { pin: { x, y }, ...place })
      setLocal({ x, y })
      if (!land) return
      const o = ctx.user.isStaff ? { ok: api.update('listing', land.id, place).ok } : runHandler('setPin', { values: place, ctx, row: land })
      setMessage(o.ok ? t('Pin saved.') : t('The pin could not be saved.'))
    },
  }
}

// ── Photos a form needs
const NEEDED: Record<string, string> = { AERIAL: 'The whole land from a distance', BOUNDARY: 'A corner or boundary stone', ACCESS_ROAD: 'The road to the land', WATER_SOURCE: 'Water: well, canal or pond', SURROUNDINGS: 'What is around the land' }
/** PhotoPlan: one place per photo that helps a buyer; up to 10 photos and 3 videos (Listing Submission FR-003). */
export function usePhotoPlan(p: BlockProps) {
  const ctx = ctxOf(p)
  const row = p.row
  const fresh = Boolean(p.step)
  const name = fresh ? LISTING_DRAFT : `photos:${s(row?.id ?? ctx.params.id)}`
  useSaved(name)
  const [message, setMessage] = useState('')
  const now = p.now === true
  const stored: DraftPhoto[] = now ? db.all('mediaAsset').filter((m) => m.listingId === (row?.listingId ?? row?.id)).map((m) => ({ src: s(m.thumbSrc || m.src), view: s(m.view), caption: s(m.caption), kind: m.mediaType === 'VIDEO' ? 'VIDEO' : 'PHOTO', geoLat: (m.geoLat as number) ?? null, geoLng: (m.geoLng as number) ?? null })) : photosOf(name)
  const photos = stored.filter((x) => x.kind === 'PHOTO')
  const videos = stored.filter((x) => x.kind === 'VIDEO')
  const add = async (view: string, kind: 'PHOTO' | 'VIDEO' = 'PHOTO') => {
    if ((kind === 'PHOTO' ? photos.length : videos.length) >= (kind === 'PHOTO' ? 10 : 3)) return setMessage(t('Up to 10 photos and 3 videos.'))
    setMessage(t('Adding it. This can take a few seconds.')) // the place is looked up too
    const got = await (kind === 'VIDEO' ? device.pickVideo() : device.pickPhoto(true))
    if (!got) return setMessage('')
    const next: DraftPhoto = { src: got.src, view, kind, caption: t(NEEDED[view]), geoLat: got.geoLat, geoLng: got.geoLng }
    if (now && row) { const o = runHandler('addPhoto', { values: { ...next, mediaType: kind }, ctx, row }); setMessage(o.ok ? t('Photo added. We check it before buyers see it.') : o.errors.map((e) => t(e)).join(' ')) }
    else { saveDraft(name, { photos: [...photosOf(name), next] }); setMessage('') }
  }
  return {
    before: p.before && row ? db.all('fieldReportPhoto').filter((x) => { const r = db.get('fieldReport', s(x.reportId)); return r?.listingId === row.listingId && r?.adminStatus === 'APPROVED' && isPicture(x.gcsPath) }).slice(-6).map((x) => s(x.gcsPath)) : [],
    hidden: fresh && p.step !== ctx.params.step, title: t(p.title ?? 'Photos'), text: t(p.text ?? 'Add up to 10 photos and 3 short videos. We check them before buyers see them.'), message, add, videos,
    slots: MEDIA_VIEWS.map((view) => ({ view, label: t(NEEDED[view]), photos: photos.filter((x) => x.view === view) })), count: t('{n} of 10 photos · {v} of 3 videos', { n: photos.length, v: videos.length }),
    remove: now ? null : (x: DraftPhoto) => saveDraft(name, { photos: photosOf(name).filter((y) => y !== x) }),
  }
}

// ── Papers
export type Paper = { id: string; name: string; state: string; tone: 'success' | 'warning' | 'danger' | 'neutral'; note: string; canAsk: boolean; canNotify: boolean; listing: string }
/** The sharing rule wins over the review: a title deed stays closed also when it is approved (Document Access US-001). */
export function paperOf(d: Row, ctx: Ctx): Paper {
  const rule = db.all('documentSharingRule').find((r) => r.documentType === d.documentType && r.status !== 'DRAFT') ?? db.all('documentSharingRule').find((r) => r.documentType === d.documentType)
  const label = s(derived('listingDocument', d as never).availabilityLabel)
  const closed = d.reviewStatus === 'APPROVED' && rule?.shareable === false
  const mine = db.all('documentAccessRequest').find((r) => r.docId === d.id && ctx.user.id && r.buyerId === ctx.user.id && ['PENDING_PAYMENT', 'UNDER_REVIEW', 'APPROVED'].includes(s(r.status)) && !(r.expiresAt && Date.parse(s(r.expiresAt)) < Date.now()))
  return { id: d.id, name: wordOf(d.documentType), state: t(closed ? 'Restricted' : label), tone: closed ? 'neutral' : d.reviewStatus === 'APPROVED' ? 'success' : d.reviewStatus === 'REJECTED' ? 'danger' : 'warning', note: mine ? t('You asked for it: {state}', { state: wordOf(mine.status) }) : '', canAsk: !closed && d.reviewStatus === 'APPROVED' && d.accessControl !== 'PLATFORM_RESTRICTED' && !mine, canNotify: d.reviewStatus === 'UNDER_REVIEW', listing: t(api.get('listing', s(d.listingId))?.title ?? '') }
}
/** DocumentList: `mode` read (names and state), ask (a buyer picks one), own (the owner's papers, with upload), pick (which papers exist, in the form). */
export function useDocuments(p: BlockProps) {
  const ctx = ctxOf(p)
  const mode = s(p.mode || 'read')
  const draft = useSaved(LISTING_DRAFT)
  const chosen = useSaved('papers')
  const listingId = p.of ? s(landOf(p, ctx)?.id) : s(ctx.params.listingId ?? ctx.params.id)
  const docs = p.entity === 'listingDocument' ? p.rows : db.all('listingDocument').filter((d) => d.listingId === listingId)
  const [message, setMessage] = useState('')
  const seller = db.get('seller', ctx.user.sellerId)
  const locked = mode === 'own' && seller?.kycStatus !== 'KYC_APPROVED'
  const lands = api.list('listing', (l) => l.sellerId === ctx.user.sellerId && ctx.user.sellerId !== '')
  const upload = useForm({
    fields: fieldsFor('listingDocument', ['listingId', { key: 'documentType', required: true }]).map((f) => (f.key === 'listingId' ? { ...f, options: lands.map((l) => ({ value: l.id, label: t(l.title) })) } : f)),
    send: (v) => runHandler('uploadDocument', { values: v, ctx }),
  })
  const types = fieldsFor('listing', ['declaredDocuments'])[0].options ?? []
  const have = (draft.declaredDocuments as string[] | undefined) ?? []
  return {
    hidden: Boolean(p.step) && p.step !== ctx.params.step, mode, title: t(p.title ?? 'Documents'), message,
    text: mode === 'own' ? t('Your papers are private. Buyers only see which papers exist, never the papers, and your ID paper is never shown to anyone. BhoomiPe decides which kinds can be shared.') : mode === 'pick' ? t('Only the ROR is needed for the listing to go live. Upload the papers after you submit.') : t('The list is free. A full paper needs sign-in, a fee and a check by our team.'),
    papers: docs.map((d) => paperOf(d as Row, ctx)), empty: t('No papers uploaded yet.'), locked: locked ? t('Papers open once your identity is approved. Finish the Aadhaar check first.') : '',
    upload: mode === 'own' && !locked ? upload : null as FormView | null,
    picked: s(chosen[listingId]), pick: (id: string) => saveDraft('papers', { [listingId]: id }),
    notify: (x: Paper) => { const o = runHandler('notifyDocument', { values: { docId: x.id, listingId }, ctx }); setMessage(o.ok ? t(o.message ?? '') : o.errors.map((e) => t(e)).join(' ')) },
    types, have, toggleType: (v: string) => saveDraft(LISTING_DRAFT, { declaredDocuments: have.includes(v) ? have.filter((x) => x !== v) : [...have, v] }),
    order: () => nav.go(`/buyer/documents/${listingId}`),
  }
}
export const landTitle = (id: unknown): string => { const l = api.get('listing', s(id)); return l ? titleOf('listing', l) : '' }
export const fieldText = (entity: string, key: string, row: Row) => ({ label: labelOf(entity, key), value: valueText(entity, key, row) })
