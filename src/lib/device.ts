/** lib/device.ts — what shared code may ask of the device. Each app gives its own way; without one, nothing happens. */
export type PickedPhoto = { src: string; name: string; geoLat: number | null; geoLng: number | null }
export type Device = {
  copy: (text: string) => Promise<boolean>
  open: (url: string) => void
  save: (name: string, text: string) => void
  /** `place`: also where the picture was taken. Asked only where it is used: it needs a permission and can take seconds. */
  pickPhoto: (place?: boolean) => Promise<PickedPhoto | null>
  pickVideo: () => Promise<PickedPhoto | null>
  origin: () => string
  /** Google sign-in in live mode: the signed answer, or nothing. */
  google: () => Promise<string>
}
let app: Device = { copy: async () => false, open: () => undefined, save: () => undefined, pickPhoto: async () => null, pickVideo: async () => null, origin: () => '', google: async () => '' }
export const setDevice = (d: Partial<Device>): void => { app = { ...app, ...d } }
export const device: Device = { copy: (x) => app.copy(x), open: (u) => app.open(u), save: (n, x) => app.save(n, x), pickPhoto: (place) => app.pickPhoto(place), pickVideo: () => app.pickVideo(), origin: () => app.origin(), google: () => app.google() }
