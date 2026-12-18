/**
 * config/mapFrame.ts — the lat/lng box the schematic map frame (0–100 × 0–100) stands for.
 * TODO(real): replaced by the map provider's projection when real tiles arrive.
 */
export const mapFrame = { north: 20.6, south: 19.8, west: 85.3, east: 86.3 } as const

export const toLatLng = (x: number, y: number) => ({
  lat: Math.round((mapFrame.north - (y / 100) * (mapFrame.north - mapFrame.south)) * 10000) / 10000,
  lng: Math.round((mapFrame.west + (x / 100) * (mapFrame.east - mapFrame.west)) * 10000) / 10000,
})
