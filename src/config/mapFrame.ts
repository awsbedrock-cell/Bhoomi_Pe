/**
 * config/mapFrame.ts — how the schematic map stands in for real coordinates until a map provider is chosen.
 * The pin picker shows a close-up around the seller's district centre; a click becomes coordinates within
 * `spanDegrees` of that centre, and a position on the overview map near the district's own map position.
 * TODO(real): replaced by the map provider's projection when real tiles arrive.
 */
export const mapFrame = { spanDegrees: 0.3, overviewSpread: 0.08 } as const

type Centre = { lat: number; lng: number; mapX: number; mapY: number }

export const pinToPlace = (x: number, y: number, c: Centre) => ({
  geoLat: Math.round((c.lat + ((50 - y) / 100) * mapFrame.spanDegrees) * 10000) / 10000,
  geoLng: Math.round((c.lng + ((x - 50) / 100) * mapFrame.spanDegrees) * 10000) / 10000,
  mapX: Math.round((c.mapX + (x - 50) * mapFrame.overviewSpread) * 10) / 10,
  mapY: Math.round((c.mapY + (y - 50) * mapFrame.overviewSpread) * 10) / 10,
})
