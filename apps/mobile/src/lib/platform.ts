/**
 * lib/platform.ts — the mobile platform seam. Everything native lives here: AsyncStorage, Linking, network state.
 * Screens and the shared layer never import expo-* or react-native-async-storage directly.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as ImagePicker from 'expo-image-picker'
import * as Linking from 'expo-linking'
import { Platform, Share } from 'react-native'
import type { PickedPhoto } from '@shared/lib/device'
import type { PersistAdapter } from '@shared/lib/persist'

const NS = 'app:'

/**
 * AsyncStorage is asynchronous; the shared persist seam is synchronous. So every saved value is read into memory once
 * at start-up (hydrateStorage), reads come from memory, and writes go to memory and AsyncStorage (write-through).
 */
const cache = new Map<string, string>()

export async function hydrateStorage(): Promise<PersistAdapter> {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(NS))
    const pairs = await AsyncStorage.multiGet(keys)
    for (const [k, v] of pairs) if (v != null) cache.set(k, v)
  } catch {
    // Storage unavailable: the app still works for this session from memory.
  }
  return asyncStorageAdapter
}

export const asyncStorageAdapter: PersistAdapter = {
  getItem: (key) => cache.get(key) ?? null,
  setItem: (key, value) => {
    cache.set(key, value)
    return AsyncStorage.setItem(key, value)
  },
  removeItem: (key) => {
    cache.delete(key)
    void AsyncStorage.removeItem(key).catch(() => undefined)
  },
  keys: () => [...cache.keys()],
}

/** Opens a phone number, e-mail or web page in the system app. */
export async function openExternal(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url)
    return true
  } catch {
    return false
  }
}

/** Copying and saving go through the phone's own share sheet. */
export async function shareText(message: string, title?: string): Promise<boolean> {
  try {
    const r = await Share.share({ message, title })
    return r.action !== Share.dismissedAction
  } catch {
    return false
  }
}

/** Camera first, the gallery when the camera is not allowed; the place comes from the photo itself when it has one. */
export const takePhoto = (): Promise<PickedPhoto | null> => pick('images')
export const takeVideo = (): Promise<PickedPhoto | null> => pick('videos')
async function pick(kind: 'images' | 'videos'): Promise<PickedPhoto | null> {
  const ask: ImagePicker.ImagePickerOptions = { mediaTypes: [kind], videoMaxDuration: 30, quality: 0.5, exif: true, base64: false }
  try {
    const camera = await ImagePicker.requestCameraPermissionsAsync()
    const r = camera.granted ? await ImagePicker.launchCameraAsync(ask) : await ImagePicker.launchImageLibraryAsync(ask)
    const a = r.canceled ? undefined : r.assets[0]
    if (!a) return null
    const at = (v: unknown, ref: unknown) => (typeof v === 'number' ? (ref === 'S' || ref === 'W' ? -v : v) : null)
    return { src: a.uri, name: a.fileName ?? 'photo.jpg', geoLat: at(a.exif?.GPSLatitude, a.exif?.GPSLatitudeRef), geoLng: at(a.exif?.GPSLongitude, a.exif?.GPSLongitudeRef) }
  } catch {
    return null
  }
}

/** The address of this app when it runs in a browser; on a phone the site's address comes from the build. */
export const webOrigin = (): string => (Platform.OS === 'web' ? window.location.origin : '')
