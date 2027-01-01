/** lib/address.ts — where the phone is now, in the words of the page files (the only file besides the root that knows expo-router). */
import { useGlobalSearchParams, useLocalSearchParams, usePathname } from 'expo-router'

export function useAddress(): { params: Record<string, string>; path: string } {
  const all = useLocalSearchParams()
  const params = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, Array.isArray(v) ? v[0] : String(v ?? '')]))
  return { params, path: usePathname() }
}
export const useQuery = (name: string): string => { const v = useGlobalSearchParams()[name]; return Array.isArray(v) ? v[0] : v ?? '' }
