/**
 * App router — the ONE place every screen is registered. Each route lists its path, screen,
 * who may open it (config/access.ts) and, if it appears in the menu, its nav group and label.
 */
import type { ReactNode } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { ACCESS, type AccessKey } from './config/access'
import { S } from './strings/en'
import { AppShell, type NavItem } from './components/layout/AppShell'
import { RequireRole } from './components/domain/RequireRole'
import Home from './pages/public/Home'
import Search from './pages/public/Search'
import ListingDetail from './pages/public/ListingDetail'
import Signup from './pages/public/Signup'
import Login from './pages/public/Login'
import Dashboard from './pages/public/Dashboard'
import Account from './pages/public/Account'
import Roadmap from './pages/public/Roadmap'
import NotFound from './pages/public/NotFound'
import Saved from './pages/buyer/Saved'
import Requests from './pages/buyer/Requests'
import Bookings from './pages/buyer/Bookings'
import Financing from './pages/buyer/Financing'
import Monitoring from './pages/buyer/Monitoring'
import SellerHome from './pages/seller/SellerHome'
import MyListings from './pages/seller/MyListings'
import ListingForm from './pages/seller/ListingForm'
import SellerListing from './pages/seller/SellerListing'
import SellerDocuments from './pages/seller/SellerDocuments'
import SellerDemand from './pages/seller/SellerDemand'
import BrokerHome from './pages/broker/BrokerHome'
import Claims from './pages/broker/Claims'
import Deals from './pages/broker/Deals'
import Payouts from './pages/broker/Payouts'
import ShareCards from './pages/broker/ShareCards'
import Overview from './pages/admin/Overview'
import SupportWorkbench from './pages/admin/SupportWorkbench'
import Verification from './pages/admin/Verification'
import VerificationReview from './pages/admin/VerificationReview'
import AssistedSignup from './pages/field/AssistedSignup'
import JoinFieldTeam from './pages/public/JoinFieldTeam'
import Kyc from './pages/admin/Kyc'
import Boundary from './pages/admin/Boundary'
import Documents from './pages/admin/Documents'
import Crm from './pages/admin/Crm'
import SiteVisits from './pages/admin/SiteVisits'
import AdminBookings from './pages/admin/Bookings'
import Complaints from './pages/admin/Complaints'
import Payments from './pages/admin/Payments'
import Partners from './pages/admin/Partners'
import MonitoringOps from './pages/admin/MonitoringOps'
import TrustContentAdmin from './pages/admin/TrustContentAdmin'
import BrokerOps from './pages/admin/BrokerOps'
import AiAssist from './pages/admin/AiAssist'
import Access from './pages/admin/Access'

type RouteDef = { path: string; element: ReactNode; access: AccessKey; nav?: { group: NavItem['group']; label: string; show?: AccessKey } }

const ROUTES: RouteDef[] = [
  { path: '/', element: <Home />, access: 'public', nav: { group: 'explore', label: S.nav.home } },
  { path: '/search', element: <Search />, access: 'public', nav: { group: 'explore', label: S.nav.search } },
  { path: '/listings/:id', element: <ListingDetail />, access: 'public' },
  { path: '/login', element: <Login />, access: 'public', nav: { group: 'explore', label: S.nav.login, show: 'guests' } },
  { path: '/dashboard', element: <Dashboard />, access: 'account', nav: { group: 'explore', label: S.nav.dashboard } },
  { path: '/signup', element: <Signup />, access: 'public' },
  { path: '/account', element: <Account />, access: 'account', nav: { group: 'explore', label: S.nav.account } },
  { path: '/join-field-team', element: <JoinFieldTeam />, access: 'public' },
  { path: '/roadmap', element: <Roadmap />, access: 'public', nav: { group: 'explore', label: S.nav.roadmap } },

  { path: '/buyer/saved', element: <Saved />, access: 'buyer', nav: { group: 'buyer', label: S.nav.buyerSaved } },
  { path: '/buyer/requests', element: <Requests />, access: 'buyer', nav: { group: 'buyer', label: S.nav.buyerRequests } },
  { path: '/buyer/bookings', element: <Bookings />, access: 'buyer', nav: { group: 'buyer', label: S.nav.buyerBookings } },
  { path: '/buyer/financing', element: <Financing />, access: 'buyer', nav: { group: 'buyer', label: S.nav.buyerFinancing } },
  { path: '/buyer/monitoring', element: <Monitoring />, access: 'buyer', nav: { group: 'buyer', label: S.nav.buyerMonitoring } },

  { path: '/seller', element: <SellerHome />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerHome } },
  { path: '/seller/listings', element: <MyListings />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerListings } },
  { path: '/seller/listings/new', element: <ListingForm />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerNew } },
  { path: '/seller/listings/:id', element: <SellerListing />, access: 'seller' },
  { path: '/seller/listings/:id/edit', element: <ListingForm />, access: 'seller' },
  { path: '/seller/documents', element: <SellerDocuments />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerDocuments } },
  { path: '/seller/demand', element: <SellerDemand />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerDemand } },

  { path: '/broker', element: <BrokerHome />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerHome } },
  { path: '/broker/claims', element: <Claims />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerClaims } },
  { path: '/broker/deals', element: <Deals />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerDeals } },
  { path: '/broker/payouts', element: <Payouts />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerPayouts } },
  { path: '/broker/share', element: <ShareCards />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerShare } },

  { path: '/field/assisted-signup', element: <AssistedSignup />, access: 'fieldAssist', nav: { group: 'field', label: S.nav.fieldAssisted } },

  { path: '/admin', element: <Overview />, access: 'adminOverview', nav: { group: 'operations', label: S.nav.adminOverview } },
  { path: '/admin/support', element: <SupportWorkbench />, access: 'support', nav: { group: 'operations', label: S.nav.adminSupport } },
  { path: '/admin/verification', element: <Verification />, access: 'verification', nav: { group: 'operations', label: S.nav.adminVerification } },
  { path: '/admin/verification/:id', element: <VerificationReview />, access: 'verification' },
  { path: '/admin/kyc', element: <Kyc />, access: 'kyc', nav: { group: 'operations', label: S.nav.adminKyc } },
  { path: '/admin/boundary', element: <Boundary />, access: 'boundary', nav: { group: 'operations', label: S.nav.adminBoundary } },
  { path: '/admin/documents', element: <Documents />, access: 'documents', nav: { group: 'operations', label: S.nav.adminDocuments } },
  { path: '/admin/crm', element: <Crm />, access: 'crm', nav: { group: 'operations', label: S.nav.adminCrm } },
  { path: '/admin/site-visits', element: <SiteVisits />, access: 'siteVisits', nav: { group: 'operations', label: S.nav.adminSiteVisits } },
  { path: '/admin/bookings', element: <AdminBookings />, access: 'bookings', nav: { group: 'operations', label: S.nav.adminBookings } },
  { path: '/admin/complaints', element: <Complaints />, access: 'complaints', nav: { group: 'operations', label: S.nav.adminComplaints } },
  { path: '/admin/payments', element: <Payments />, access: 'payments', nav: { group: 'operations', label: S.nav.adminPayments } },
  { path: '/admin/monitoring', element: <MonitoringOps />, access: 'monitoring', nav: { group: 'operations', label: S.nav.adminMonitoring } },
  { path: '/admin/trust-content', element: <TrustContentAdmin />, access: 'trust', nav: { group: 'operations', label: S.nav.adminTrust } },
  { path: '/admin/brokers', element: <BrokerOps />, access: 'brokers', nav: { group: 'operations', label: S.nav.adminBrokers } },
  { path: '/admin/partners', element: <Partners />, access: 'partners', nav: { group: 'admin', label: S.nav.adminPartners } },
  { path: '/admin/ai-assist', element: <AiAssist />, access: 'ai', nav: { group: 'admin', label: S.nav.adminAi } },
  { path: '/admin/access', element: <Access />, access: 'access', nav: { group: 'admin', label: S.nav.adminAccess } },
]

const NAV: NavItem[] = ROUTES.filter((r) => r.nav).map((r) => ({ path: r.path, label: r.nav!.label, group: r.nav!.group, roles: ACCESS[r.nav!.show ?? r.access] }))

export default function App() {
  return (
    <HashRouter>
      <AppShell nav={NAV}>
        <Routes>
          {ROUTES.map((r) => (
            <Route key={r.path} path={r.path} element={<RequireRole roles={ACCESS[r.access]}>{r.element}</RequireRole>} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AppShell>
    </HashRouter>
  )
}
