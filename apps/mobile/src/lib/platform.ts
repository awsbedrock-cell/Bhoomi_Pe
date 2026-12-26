/**
 * lib/platform.ts — the mobile platform seam. Everything native lives here: AsyncStorage, Linking, network state.
 * Screens and the shared layer never import expo-* or react-native-async-storage directly.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Linking from 'expo-linking'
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
    void AsyncStorage.setItem(key, value).catch(() => undefined)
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
