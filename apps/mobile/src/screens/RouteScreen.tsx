/**
 * RouteScreen — what every generated app/ route file renders. Looks the path up in the route table (generated from the
 * web route map), applies the same role guard as web, then shows the hand-built native screen, the generic record page
 * or create form, a redirect, or the catalog-driven HubScreen.
 */
import type { ReactNode } from 'react'
import { Redirect, useLocalSearchParams } from 'expo-router'
import { Guard } from '../components/Guard'
import { ROUTE_TABLE } from './routeTable'
import { EntityCreate, EntityDetail } from './entity'
import { HubScreen } from './HubScreen'
import { ListingDetail, Home, MapView, Saved, Search } from './custom/buy'
import { ContinueAs, Login, SignupIntent, SignupLand, SignupLanguage, SignupName, SignupOtp, SignupPaused, SignupPhone, Splash, StaffSignIn } from './custom/onboarding'
import { Dashboard, NotFound, Profile, SellStart, StaffHome } from './custom/account'

type Params = Record<string, string>

/** Hand-built native screens, keyed by the web page component the route uses. Every other route uses HubScreen. */
export const NATIVE: Record<string, (p: Params) => ReactNode> = {
  Home: () => <Home />,
  Search: () => <Search />,
  MapView: () => <MapView />,
  ListingDetail: (p) => <ListingDetail id={p.id} />,
  Saved: () => <Saved />,
  Splash: () => <Splash />,
  Login: () => <Login />,
  StaffSignIn: () => <StaffSignIn />,
  SignupLanguage: () => <SignupLanguage />,
  SignupPhone: () => <SignupPhone />,
  SignupOtp: () => <SignupOtp />,
  SignupName: () => <SignupName />,
  SignupIntent: () => <SignupIntent />,
  SignupLand: () => <SignupLand />,
  SignupPaused: () => <SignupPaused />,
  ContinueAs: () => <ContinueAs />,
  Profile: () => <Profile />,
  Dashboard: () => <Dashboard />,
  SellStart: () => <SellStart />,
  StaffHome: () => <StaffHome />,
}

export function RouteScreen({ path }: { path: string }) {
  const params = useLocalSearchParams<Params>()
  const spec = ROUTE_TABLE.find((r) => r.path === path)
  if (!spec) return <NotFound />
  if (spec.kind === 'redirect') return <Redirect href={spec.to as never} />
  const id = String(Object.values(params)[0] ?? '')
  let body: ReactNode
  if (spec.kind === 'detail' && spec.entity) body = <EntityDetail entity={spec.entity} id={id} backTo={spec.backTo ?? '/'} related={spec.related} canEdit={spec.canEdit} editFields={spec.editFields} />
  else if (spec.kind === 'create' && spec.entity) body = <EntityCreate entity={spec.entity} backTo={spec.backTo ?? '/'} fields={spec.fields} fixed={spec.fixed} donePath={spec.donePath} />
  else body = NATIVE[spec.component ?? '']?.(params) ?? <HubScreen path={path} component={spec.component} />
  return <Guard access={spec.access} path={path}>{body}</Guard>
}
