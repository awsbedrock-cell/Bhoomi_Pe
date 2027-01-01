/** The address for tests: a page is opened by setting it. */
let now: { params: Record<string, string>; path: string } = { params: {}, path: '/' }
export const setAddress = (params: Record<string, string>, path: string) => { now = { params, path } }
export const useLocalSearchParams = () => now.params
export const useGlobalSearchParams = () => now.params
export const usePathname = () => now.path
export const useIsFocused = () => true
