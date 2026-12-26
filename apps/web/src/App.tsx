/**
 * App router — the ONE place every screen is registered. Each route lists its path, screen,
 * who may open it (config/access.ts) and, if it appears in the menu, its nav group and label.
 * Every screen in the BhoomiPe project hub (192) maps to one of these routes — see
 * src/data/screen.ts (the screen catalog) and tests/contract/screens.test.ts.
 */
import { lazy, Suspense, type ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ACCESS, type AccessKey } from '@shared/config/access'
import { S } from '@shared/strings/en'
import { AppShell, type NavItem } from './components/layout/AppShell'
import { RequireRole } from './components/access/RequireRole'
import { EntityCreatePage, EntityDetailPage } from './components/entity/EntityPages'
import { Loader } from './components/ui/Loader'

/* Every screen loads on demand (code-split per route); the Suspense fallback is the ui/Loader. */
const Home = lazy(() => import('./pages/public/Home'))
const Search = lazy(() => import('./pages/public/Search'))
const ListingDetail = lazy(() => import('./pages/public/ListingDetail'))
const Login = lazy(() => import('./pages/public/Login'))
const Dashboard = lazy(() => import('./pages/public/Dashboard'))
const Roadmap = lazy(() => import('./pages/public/Roadmap'))
const NotFound = lazy(() => import('./pages/public/NotFound'))
const MapView = lazy(() => import('./pages/buy/MapView'))
const PlotMapPage = lazy(() => import('./pages/buy/PlotMapPage'))
const ListingUnavailable = lazy(() => import('./pages/buy/ListingUnavailable'))
const SharedLink = lazy(() => import('./pages/buy/SharedLink'))
const RequestSent = lazy(() => import('./pages/buy/RequestSent'))
const DocBundle = lazy(() => import('./pages/buy/DocBundle'))
const DocRequestStatus = lazy(() => import('./pages/buy/DocRequestStatus'))
const DocView = lazy(() => import('./pages/buy/DocView'))
const MyPayment = lazy(() => import('./pages/buy/MyPayment'))
const BuyerDeal = lazy(() => import('./pages/buy/BuyerDeal'))
const AgreedPricePage = lazy(() => import('./pages/buy/AgreedPricePage'))
const MonitoringReport = lazy(() => import('./pages/buy/MonitoringReport'))
const ReelsStart = lazy(() => import('./pages/buy/ReelsStart'))
const ReelsQuestions = lazy(() => import('./pages/buy/ReelsQuestions'))
const Reels = lazy(() => import('./pages/buy/Reels'))
const Saved = lazy(() => import('./pages/buyer/Saved'))
const Requests = lazy(() => import('./pages/buyer/Requests'))
const Bookings = lazy(() => import('./pages/buyer/Bookings'))
const Financing = lazy(() => import('./pages/buyer/Financing'))
const Monitoring = lazy(() => import('./pages/buyer/Monitoring'))
const Splash = lazy(() => import('./pages/onboarding/Splash'))
const SignupLanguage = lazy(() => import('./pages/onboarding/SignupLanguage'))
const SignupPhone = lazy(() => import('./pages/onboarding/SignupPhone'))
const SignupOtp = lazy(() => import('./pages/onboarding/SignupOtp'))
const SignupName = lazy(() => import('./pages/onboarding/SignupName'))
const SignupIntent = lazy(() => import('./pages/onboarding/SignupIntent'))
const SignupLand = lazy(() => import('./pages/onboarding/SignupLand'))
const SignupPaused = lazy(() => import('./pages/onboarding/SignupPaused'))
const ContinueAs = lazy(() => import('./pages/account/ContinueAs'))
const SignedOutOtherDevice = lazy(() => import('./pages/account/SignedOutOtherDevice'))
const SignedOutSuspended = lazy(() => import('./pages/account/SignedOutSuspended'))
const TermsUpdated = lazy(() => import('./pages/account/TermsUpdated'))
const Reverify = lazy(() => import('./pages/account/Reverify'))
const InviteAccept = lazy(() => import('./pages/account/InviteAccept'))
const InviteNew = lazy(() => import('./pages/account/InviteNew'))
const InviteSent = lazy(() => import('./pages/account/InviteSent'))
const Profile = lazy(() => import('./pages/account/Profile'))
const AddJourney = lazy(() => import('./pages/account/AddJourney'))
const ChangePhone = lazy(() => import('./pages/account/ChangePhone'))
const PhoneChanged = lazy(() => import('./pages/account/PhoneChanged'))
const DeleteAccount = lazy(() => import('./pages/account/DeleteAccount'))
const AccountDeleted = lazy(() => import('./pages/account/AccountDeleted'))
const Recover = lazy(() => import('./pages/account/Recover'))
const RecoverRequested = lazy(() => import('./pages/account/RecoverRequested'))
const Notifications = lazy(() => import('./pages/account/Notifications'))
const SellStart = lazy(() => import('./pages/sell/SellStart'))
const SellerType = lazy(() => import('./pages/sell/SellerType'))
const SellerAddress = lazy(() => import('./pages/sell/SellerAddress'))
const IdCheck = lazy(() => import('./pages/sell/IdCheck'))
const IdCheckResult = lazy(() => import('./pages/sell/IdCheckResult'))
const BrokerArea = lazy(() => import('./pages/sell/BrokerArea'))
const ListingWizard = lazy(() => import('./pages/sell/ListingWizard'))
const ListingSubmitted = lazy(() => import('./pages/sell/ListingSubmitted'))
const ListingDuplicate = lazy(() => import('./pages/sell/ListingDuplicate'))
const SellerHome = lazy(() => import('./pages/seller/SellerHome'))
const MyListings = lazy(() => import('./pages/seller/MyListings'))
const ListingForm = lazy(() => import('./pages/seller/ListingForm'))
const SellerListing = lazy(() => import('./pages/seller/SellerListing'))
const SellerDocuments = lazy(() => import('./pages/seller/SellerDocuments'))
const SellerDemand = lazy(() => import('./pages/seller/SellerDemand'))
const BrokerHome = lazy(() => import('./pages/broker/BrokerHome'))
const BrokerWork = lazy(() => import('./pages/broker/BrokerWork'))
const Claims = lazy(() => import('./pages/broker/Claims'))
const ClaimNew = lazy(() => import('./pages/broker/ClaimNew'))
const ClaimRecorded = lazy(() => import('./pages/broker/ClaimRecorded'))
const Deals = lazy(() => import('./pages/broker/Deals'))
const Payouts = lazy(() => import('./pages/broker/Payouts'))
const ShareCards = lazy(() => import('./pages/broker/ShareCards'))
const Leads = lazy(() => import('./pages/broker/Leads'))
const LeadDetail = lazy(() => import('./pages/broker/LeadDetail'))
const BrokerAreaEdit = lazy(() => import('./pages/broker/BrokerAreaEdit'))
const JoinWho = lazy(() => import('./pages/fieldagent/JoinWho'))
const JoinWork = lazy(() => import('./pages/fieldagent/JoinWork'))
const AgentStatus = lazy(() => import('./pages/fieldagent/AgentStatus'))
const AssistedSignup = lazy(() => import('./pages/field/AssistedSignup'))
const StaffSignIn = lazy(() => import('./pages/staff/StaffSignIn'))
const StaffPersonalNumber = lazy(() => import('./pages/staff/StaffPersonalNumber'))
const StaffHome = lazy(() => import('./pages/staff/StaffHome'))
const StaffMessage = lazy(() => import('./pages/staff/StaffMessage'))
const NewEmployee = lazy(() => import('./pages/staff/NewEmployee'))
const EmployeeAccess = lazy(() => import('./pages/staff/EmployeeAccess'))
const BuyerView = lazy(() => import('./pages/staff/BuyerView'))
const Overview = lazy(() => import('./pages/admin/Overview'))
const SupportWorkbench = lazy(() => import('./pages/admin/SupportWorkbench'))
const Verification = lazy(() => import('./pages/admin/Verification'))
const VerificationReview = lazy(() => import('./pages/admin/VerificationReview'))
const Kyc = lazy(() => import('./pages/admin/Kyc'))
const Boundary = lazy(() => import('./pages/admin/Boundary'))
const Documents = lazy(() => import('./pages/admin/Documents'))
const Crm = lazy(() => import('./pages/admin/Crm'))
const SiteVisits = lazy(() => import('./pages/admin/SiteVisits'))
const AdminBookings = lazy(() => import('./pages/admin/Bookings'))
const Complaints = lazy(() => import('./pages/admin/Complaints'))
const Payments = lazy(() => import('./pages/admin/Payments'))
const Partners = lazy(() => import('./pages/admin/Partners'))
const MonitoringOps = lazy(() => import('./pages/admin/MonitoringOps'))
const TrustContentAdmin = lazy(() => import('./pages/admin/TrustContentAdmin'))
const BrokerOps = lazy(() => import('./pages/admin/BrokerOps'))
const BrokerDesk = lazy(() => import('./pages/admin/BrokerDesk'))
const AiAssist = lazy(() => import('./pages/admin/AiAssist'))
const Access = lazy(() => import('./pages/admin/Access'))
const AuditLogSearch = lazy(() => import('./pages/admin/AuditLogSearch'))
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'))
const VisitOutcome = lazy(() => import('./pages/admin/VisitOutcome'))
const Consent = lazy(() => import('./pages/admin/Consent'))
const FieldTaskDo = lazy(() => import('./pages/admin/FieldTaskDo'))
const FindLead = lazy(() => import('./pages/admin/FindLead'))
const AiPanel = lazy(() => import('./pages/admin/SimplePages').then((m) => ({ default: m.AiPanel })))
const Approvals = lazy(() => import('./pages/admin/SimplePages').then((m) => ({ default: m.Approvals })))
const BuyerRequests = lazy(() => import('./pages/admin/SimplePages').then((m) => ({ default: m.BuyerRequests })))
const Devices = lazy(() => import('./pages/admin/SimplePages').then((m) => ({ default: m.Devices })))
const FieldAgentRequests = lazy(() => import('./pages/admin/SimplePages').then((m) => ({ default: m.FieldAgentRequests })))
const FieldTasks = lazy(() => import('./pages/admin/SimplePages').then((m) => ({ default: m.FieldTasks })))
const FindAnything = lazy(() => import('./pages/admin/SimplePages').then((m) => ({ default: m.FindAnything })))
const HighDemandPage = lazy(() => import('./pages/admin/SimplePages').then((m) => ({ default: m.HighDemandPage })))
const Pipeline = lazy(() => import('./pages/admin/SimplePages').then((m) => ({ default: m.Pipeline })))
// public + buying
// onboarding, returning, profile
// selling
// broker
// field agent link + field team

type RouteDef = { path: string; element: ReactNode; access: AccessKey; nav?: { group: NavItem['group']; label: string; show?: AccessKey } }

const d = (entity: Parameters<typeof EntityDetailPage>[0]['entity'], backTo: string, extra: Partial<Parameters<typeof EntityDetailPage>[0]> = {}) => <EntityDetailPage entity={entity} backTo={backTo} {...extra} />

const ROUTES: RouteDef[] = [
  // ── Buying (guest browsing, property, saved, map, documents, deals, monitoring, reels)
  { path: '/', element: <Home />, access: 'public', nav: { group: 'explore', label: S.nav.home } },
  { path: '/search', element: <Search />, access: 'public', nav: { group: 'explore', label: S.nav.search } },
  { path: '/map', element: <MapView />, access: 'public', nav: { group: 'explore', label: S.buy.mapTitle } },
  { path: '/listings/:id', element: <ListingDetail />, access: 'public' },
  { path: '/listings/:id/map', element: <PlotMapPage />, access: 'public' },
  { path: '/listings/:id/unavailable', element: <ListingUnavailable />, access: 'public' },
  { path: '/s/:shareId', element: <SharedLink />, access: 'public' },
  { path: '/reels/start', element: <ReelsStart />, access: 'public' },
  { path: '/reels/questions', element: <ReelsQuestions />, access: 'public' },
  { path: '/reels', element: <Reels />, access: 'public', nav: { group: 'explore', label: S.buy.reelsTitle } },
  { path: '/roadmap', element: <Roadmap />, access: 'public', nav: { group: 'explore', label: S.nav.roadmap } },
  { path: '/buyer/saved', element: <Saved />, access: 'public', nav: { group: 'buyer', label: S.nav.buyerSaved } },
  { path: '/buyer/activity', element: <Requests />, access: 'buyer', nav: { group: 'buyer', label: S.buy.activityTitle } },
  { path: '/buyer/requests/:id/sent', element: <RequestSent />, access: 'buyer' },
  { path: '/buyer/visits', element: <Requests />, access: 'buyer', nav: { group: 'buyer', label: S.buy.visitsTitle } },
  { path: '/buyer/document-requests', element: <Requests />, access: 'buyer' },
  { path: '/buyer/document-requests/:id', element: <DocRequestStatus />, access: 'buyer' },
  { path: '/buyer/documents/:listingId', element: <DocBundle />, access: 'public' },
  { path: '/buyer/documents/view/:requestId', element: <DocView />, access: 'buyer' },
  { path: '/buyer/payments', element: <Requests />, access: 'buyer' },
  { path: '/buyer/payments/:id', element: <MyPayment />, access: 'buyer' },
  { path: '/buyer/deals', element: <Bookings />, access: 'buyer', nav: { group: 'buyer', label: S.buy.dealsTitle } },
  { path: '/buyer/deals/:id', element: <BuyerDeal />, access: 'buyer' },
  { path: '/buyer/financing', element: <Financing />, access: 'buyer', nav: { group: 'buyer', label: S.nav.buyerFinancing } },
  { path: '/buyer/monitoring', element: <Monitoring />, access: 'buyer', nav: { group: 'buyer', label: S.nav.buyerMonitoring } },
  { path: '/buyer/monitoring/reports/:id', element: <MonitoringReport />, access: 'buyer' },
  { path: '/deals/:id/agreed-price', element: <AgreedPricePage />, access: 'account' },

  // ── Sign-up, returning users, profile
  { path: '/welcome', element: <Splash />, access: 'public' },
  { path: '/signup', element: <Navigate to="/signup/language" replace />, access: 'public' },
  { path: '/signup/language', element: <SignupLanguage />, access: 'public' },
  { path: '/signup/phone', element: <SignupPhone />, access: 'public' },
  { path: '/signup/otp', element: <SignupOtp />, access: 'public' },
  { path: '/signup/name', element: <SignupName />, access: 'public' },
  { path: '/signup/intent', element: <SignupIntent />, access: 'account' },
  { path: '/signup/land', element: <SignupLand />, access: 'account' },
  { path: '/signup/paused', element: <SignupPaused />, access: 'public' },
  { path: '/login', element: <Login />, access: 'public', nav: { group: 'explore', label: S.nav.login, show: 'guests' } },
  { path: '/continue-as', element: <ContinueAs />, access: 'account' },
  { path: '/signed-out/other-device', element: <SignedOutOtherDevice />, access: 'public' },
  { path: '/signed-out/suspended', element: <SignedOutSuspended />, access: 'public' },
  { path: '/terms/updated', element: <TermsUpdated />, access: 'account' },
  { path: '/reverify', element: <Reverify />, access: 'account' },
  { path: '/invite/new', element: <InviteNew />, access: 'invite' },
  { path: '/invite/:inviteId', element: <InviteAccept />, access: 'public' },
  { path: '/invite/:inviteId/sent', element: <InviteSent />, access: 'invite' },
  { path: '/dashboard', element: <Dashboard />, access: 'account', nav: { group: 'explore', label: S.nav.dashboard } },
  { path: '/account', element: <Profile />, access: 'public', nav: { group: 'explore', label: S.profile.title } },
  { path: '/account/journeys', element: <AddJourney />, access: 'account' },
  { path: '/account/phone', element: <ChangePhone />, access: 'account' },
  { path: '/account/phone/done', element: <PhoneChanged />, access: 'account' },
  { path: '/account/delete', element: <DeleteAccount />, access: 'account' },
  { path: '/account/deleted', element: <AccountDeleted />, access: 'public' },
  { path: '/recover', element: <Recover />, access: 'public' },
  { path: '/recover/requested', element: <RecoverRequested />, access: 'public' },
  { path: '/notifications', element: <Notifications />, access: 'account' },

  // ── Selling: seller and broker onboarding, listing form, status, documents, demand
  { path: '/sell', element: <SellStart />, access: 'public', nav: { group: 'seller', label: S.tabs.sell, show: 'public' } },
  { path: '/sell/seller-type', element: <SellerType />, access: 'account' },
  { path: '/sell/address', element: <SellerAddress />, access: 'account' },
  { path: '/sell/broker-area', element: <BrokerArea />, access: 'account' },
  { path: '/seller', element: <SellerHome />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerHome } },
  { path: '/seller/id-check', element: <IdCheck />, access: 'seller' },
  { path: '/seller/id-check/sent', element: <IdCheckResult kind="sent" />, access: 'seller' },
  { path: '/seller/id-check/failed', element: <IdCheckResult kind="failed" />, access: 'seller' },
  { path: '/seller/listings', element: <MyListings />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerListings } },
  { path: '/seller/listings/new', element: <Navigate to="/seller/listings/new/own" replace />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerNew } },
  { path: '/seller/listings/new/:step', element: <ListingWizard />, access: 'seller' },
  { path: '/seller/listings/duplicate', element: <ListingDuplicate />, access: 'seller' },
  { path: '/seller/listings/:id', element: <SellerListing />, access: 'seller' },
  { path: '/seller/listings/:id/submitted', element: <ListingSubmitted />, access: 'seller' },
  { path: '/seller/listings/:id/edit', element: <ListingForm />, access: 'seller' },
  { path: '/seller/documents', element: <SellerDocuments />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerDocuments } },
  { path: '/seller/demand', element: <SellerDemand />, access: 'seller', nav: { group: 'seller', label: S.nav.sellerDemand } },

  // ── Broker
  { path: '/broker', element: <BrokerHome />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerHome } },
  { path: '/broker/work', element: <BrokerWork />, access: 'broker', nav: { group: 'broker', label: S.brokerWork.workTitle } },
  { path: '/broker/claims', element: <Claims />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerClaims } },
  { path: '/broker/claims/new', element: <ClaimNew />, access: 'broker' },
  { path: '/broker/claims/:id', element: d('attributionClaim', '/broker/claims', { staffView: false }), access: 'broker' },
  { path: '/broker/claims/:id/recorded', element: <ClaimRecorded />, access: 'broker' },
  { path: '/broker/deals', element: <Deals />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerDeals } },
  { path: '/broker/deals/:id', element: d('deal', '/broker/deals', { staffView: false }), access: 'broker' },
  { path: '/broker/payouts', element: <Payouts />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerPayouts } },
  { path: '/broker/leads', element: <Leads />, access: 'broker', nav: { group: 'broker', label: S.brokerWork.leadsTitle } },
  { path: '/broker/leads/:id', element: <LeadDetail />, access: 'broker' },
  { path: '/broker/area', element: <BrokerAreaEdit />, access: 'broker' },
  { path: '/broker/share', element: <ShareCards />, access: 'broker', nav: { group: 'broker', label: S.nav.brokerShare } },

  // ── Field agent link and field team
  { path: '/field-agent/join', element: <JoinWho />, access: 'public' },
  { path: '/field-agent/join/work', element: <JoinWork />, access: 'public' },
  { path: '/field-agent/waiting', element: <AgentStatus status="PENDING_APPROVAL" />, access: 'public' },
  { path: '/field-agent/approved', element: <AgentStatus status="ACTIVE" />, access: 'public' },
  { path: '/field-agent/rejected', element: <AgentStatus status="REJECTED" />, access: 'public' },
  { path: '/join-field-team', element: <Navigate to="/field-agent/join" replace />, access: 'public' },
  { path: '/field/assisted-signup', element: <AssistedSignup />, access: 'fieldAssist', nav: { group: 'field', label: S.nav.fieldAssisted } },
  { path: '/field/tasks', element: <FieldTasks />, access: 'fieldAssist', nav: { group: 'field', label: S.ops.fieldTasksTitle } },
  { path: '/field/tasks/:id', element: <FieldTaskDo />, access: 'fieldAssist' },
  { path: '/field/checks', element: <Boundary />, access: 'fieldChecks', nav: { group: 'field', label: S.desk.fieldChecks } },
  { path: '/field/checks/:id', element: d('fieldCheckTask', '/field/checks'), access: 'fieldChecks' },

  // ── Staff and admin (company login)
  { path: '/staff/sign-in', element: <StaffSignIn />, access: 'public' },
  { path: '/staff/personal-number', element: <StaffPersonalNumber />, access: 'adminOverview' },
  { path: '/staff', element: <StaffHome />, access: 'adminOverview', nav: { group: 'operations', label: S.tabs.staffHome } },
  { path: '/staff/queue', element: <SupportWorkbench />, access: 'adminOverview', nav: { group: 'operations', label: S.staff.queueTitle } },
  { path: '/staff/access-off', element: <StaffMessage kind="accessOff" />, access: 'public' },
  { path: '/staff/session-ended', element: <StaffMessage kind="sessionEnded" />, access: 'public' },
  { path: '/admin/employees', element: <Access />, access: 'access', nav: { group: 'admin', label: S.desk.employees } },
  { path: '/admin/employees/new', element: <Navigate to="/admin/employees/new/role" replace />, access: 'access' },
  { path: '/admin/employees/new/role', element: <NewEmployee step="role" />, access: 'access' },
  { path: '/admin/employees/new/details', element: <NewEmployee step="details" />, access: 'access' },
  { path: '/admin/employees/new/access', element: <NewEmployee step="access" />, access: 'access' },
  { path: '/admin/employees/new/review', element: <NewEmployee step="review" />, access: 'access' },
  { path: '/admin/employees/new/done', element: <NewEmployee step="done" />, access: 'access' },
  { path: '/admin/employees/:id', element: d('employee', '/admin/employees', { related: [{ entity: 'permissionChangeRequest', foreignKey: 'employeeId', title: S.admin.tabPermissions, columns: ['fromRole', 'toRole', 'status', 'createdAt'], detailPath: '/admin/access/requests/:id' }] }), access: 'access' },
  { path: '/admin/employees/:id/access', element: <EmployeeAccess />, access: 'access' },
  { path: '/admin/approvals', element: <Approvals />, access: 'access', nav: { group: 'admin', label: S.desk.approvals } },
  { path: '/admin/accounts', element: <Access />, access: 'accounts', nav: { group: 'admin', label: S.desk.accounts } },
  { path: '/admin/accounts/:id', element: d('account', '/admin/accounts', { related: [{ entity: 'seller', foreignKey: 'accountId', title: S.nav.sellerHome, columns: ['role', 'kycStatus', 'district'], detailPath: '/admin/kyc/:id' }, { entity: 'broker', foreignKey: 'accountId', title: S.nav.brokerHome, columns: ['name', 'status', 'operatingDistrict'], detailPath: '/admin/kyc/brokers/:id' }] }), access: 'accounts' },
  { path: '/admin/accounts/:id/buyer-view', element: <BuyerView />, access: 'support' },
  { path: '/admin/field-agents', element: <FieldAgentRequests />, access: 'access', nav: { group: 'admin', label: S.desk.agents } },
  { path: '/admin/recoveries', element: <SupportWorkbench />, access: 'support', nav: { group: 'operations', label: S.desk.recoveries } },
  { path: '/admin/recoveries/:id', element: d('account', '/admin/recoveries'), access: 'support' },
  { path: '/admin/audit', element: <Access />, access: 'access', nav: { group: 'admin', label: S.desk.audit } },
  { path: '/admin/audit/:id', element: d('auditLog', '/admin/audit'), access: 'access' },
  { path: '/admin/kyc', element: <Kyc />, access: 'kyc', nav: { group: 'operations', label: S.desk.kyc } },
  { path: '/admin/kyc/:id', element: d('seller', '/admin/kyc', { related: [{ entity: 'kycReview', foreignKey: 'sellerId', title: S.desk.kyc, columns: ['decision', 'sellerReasonCategory', 'decidedAt'] }] }), access: 'kyc' },
  { path: '/admin/kyc/brokers', element: <Kyc />, access: 'kyc' },
  { path: '/admin/kyc/brokers/:id', element: d('broker', '/admin/kyc/brokers', { related: [{ entity: 'brokerKycDocument', foreignKey: 'brokerId', title: S.nav.sellerDocuments, columns: ['documentType', 'status'] }] }), access: 'kyc' },
  { path: '/admin/verification', element: <Verification />, access: 'verification', nav: { group: 'operations', label: S.desk.listings } },
  { path: '/admin/verification/:id', element: <VerificationReview />, access: 'verification' },
  { path: '/admin/verification/:id/ai', element: <AiPanel />, access: 'ai' },
  { path: '/admin/verification/decisions', element: <Verification />, access: 'verification' },
  { path: '/admin/verification/decisions/:id', element: d('verificationDecision', '/admin/verification/decisions'), access: 'verification' },
  { path: '/admin/verification/next-actions', element: <Verification />, access: 'verification' },
  { path: '/admin/verification/next-actions/:id', element: d('verificationNextAction', '/admin/verification/next-actions'), access: 'verification' },
  { path: '/admin/verification/ai', element: <Verification />, access: 'verification' },
  { path: '/admin/verification/completion', element: <Verification />, access: 'verification' },
  { path: '/admin/verification/completion/:id', element: d('completionItem', '/admin/verification/completion', { canEdit: true, editFields: ['label', 'points', 'active'] }), access: 'verification' },
  { path: '/admin/appeals', element: <Verification />, access: 'verification', nav: { group: 'operations', label: S.desk.appeals } },
  { path: '/admin/appeals/:id', element: d('listing', '/admin/appeals', { related: [{ entity: 'verificationDecision', foreignKey: 'listingId', title: S.admin.decisions, columns: ['decision', 'adminId', 'decidedAt'] }] }), access: 'verification' },
  { path: '/admin/sharing-rules', element: <Documents />, access: 'documents' },
  { path: '/admin/sharing-rules/:id', element: d('documentSharingRule', '/admin/sharing-rules', { canEdit: true }), access: 'documents' },
  { path: '/admin/high-demand', element: <HighDemandPage />, access: 'adminOverview' },
  { path: '/admin/buyer-requests', element: <BuyerRequests />, access: 'crm', nav: { group: 'operations', label: S.desk.buyerRequests } },
  { path: '/admin/buyer-requests/new', element: <EntityCreatePage entity="buyerLead" backTo="/admin/buyer-requests" title={S.ops.newLeadTitle} subtitle={S.ops.newLeadBody} fields={['name', 'mobile', 'listingId', 'actionType', 'source', 'question']} fixed={{ buyerAccountId: '', status: 'ROUTING_FAILED', intentLevel: 'INTERESTED', consent: true }} donePath="/admin/buyer-requests/:id" />, access: 'crm' },
  { path: '/admin/buyer-requests/:id', element: d('buyerLead', '/admin/buyer-requests', { related: [{ entity: 'leadFollowUp', foreignKey: 'leadId', title: S.admin.tabFollowUps, columns: ['note', 'nextContactAt'] }] }), access: 'crm' },
  { path: '/admin/document-requests', element: <Documents />, access: 'documents', nav: { group: 'operations', label: S.desk.docRequests } },
  { path: '/admin/document-requests/:id', element: d('documentAccessRequest', '/admin/document-requests'), access: 'documents' },
  { path: '/admin/documents', element: <Documents />, access: 'documents' },
  { path: '/admin/documents/:id', element: d('listingDocument', '/admin/documents'), access: 'documents' },
  { path: '/admin/documents/more-info', element: <Documents />, access: 'documents' },
  { path: '/admin/documents/more-info/:id', element: d('moreInfoRequest', '/admin/documents/more-info'), access: 'documents' },
  { path: '/admin/documents/notify', element: <Documents />, access: 'documents' },
  { path: '/admin/documents/notify/:id', element: d('notifySubscription', '/admin/documents/notify'), access: 'documents' },
  { path: '/admin/trust-content', element: <TrustContentAdmin />, access: 'trust', nav: { group: 'operations', label: S.desk.trust } },
  { path: '/admin/trust-content/new', element: <EntityCreatePage entity="trustContent" backTo="/admin/trust-content" title={S.nav.adminTrust} fixed={{ status: 'DRAFT' }} donePath="/admin/trust-content/:id" />, access: 'trust' },
  { path: '/admin/trust-content/:id', element: d('trustContent', '/admin/trust-content', { canEdit: true }), access: 'trust' },
  { path: '/admin/financing', element: <AdminBookings />, access: 'bookings' },
  { path: '/admin/financing/report', element: <AdminBookings />, access: 'bookings' },
  { path: '/admin/financing/:id', element: d('financingNeed', '/admin/financing'), access: 'bookings' },
  { path: '/admin/deals', element: <AdminBookings />, access: 'bookings', nav: { group: 'operations', label: S.desk.deals } },
  { path: '/admin/deals/:id', element: d('transactionMilestone', '/admin/deals', { related: [{ entity: 'milestoneBlocker', foreignKey: 'milestoneId', title: S.buyer.blockedBy.split(':')[0], columns: ['category', 'status'] }, { entity: 'milestoneTransitionLog', foreignKey: 'milestoneId', title: S.admin.recentAudit, columns: ['fromStage', 'toStage', 'createdAt'] }] }), access: 'bookings' },
  { path: '/admin/field-reports', element: <MonitoringOps />, access: 'monitoring' },
  { path: '/admin/field-reports/:id', element: d('fieldReport', '/admin/monitoring/reports'), access: 'monitoring' },
  { path: '/admin/settings/visit-window', element: <SettingsPage title={S.ops.visitWindowTitle} subtitle={S.ops.visitWindowBody} fields={['visitWindowDays']} />, access: 'settings' },

  // ── Broker desk for staff
  { path: '/admin/brokers', element: <BrokerDesk />, access: 'brokers', nav: { group: 'operations', label: S.desk.brokers } },
  { path: '/admin/brokers/claims', element: <BrokerOps />, access: 'brokers' },
  { path: '/admin/brokers/claims/:id', element: d('attributionClaim', '/admin/brokers/claims'), access: 'brokers' },
  { path: '/admin/brokers/disputes', element: <BrokerOps />, access: 'brokers' },
  { path: '/admin/brokers/disputes/:id', element: d('attributionDispute', '/admin/brokers/disputes'), access: 'brokers' },
  { path: '/admin/brokers/deals', element: <BrokerOps />, access: 'brokers' },
  { path: '/admin/brokers/deals/:id', element: d('deal', '/admin/brokers/deals', { canEdit: true, editFields: ['status', 'blockerCategory', 'internalNotes'] }), access: 'brokers' },
  { path: '/admin/brokers/payouts', element: <BrokerOps />, access: 'brokers' },
  { path: '/admin/brokers/payouts/:id', element: d('commissionPayout', '/admin/brokers/payouts'), access: 'brokers' },
  { path: '/admin/brokers/commission-rules', element: <BrokerOps />, access: 'brokers' },
  { path: '/admin/brokers/commission-rules/new', element: <EntityCreatePage entity="commissionRule" backTo="/admin/brokers/commission-rules" title={S.admin.tabRules} fixed={{ status: 'DRAFT', createdBy: '' }} donePath="/admin/brokers/commission-rules/:id" />, access: 'brokers' },
  { path: '/admin/brokers/commission-rules/:id', element: d('commissionRule', '/admin/brokers/commission-rules', { canEdit: true }), access: 'brokers' },
  { path: '/admin/brokers/routing', element: <BrokerOps />, access: 'brokers' },
  { path: '/admin/brokers/routing/:id', element: d('buyerLead', '/admin/brokers/routing', { related: [{ entity: 'buyerLeadRoutingEvent', foreignKey: 'leadId', title: S.admin.tabRouting, columns: ['brokerId', 'reason', 'createdAt'] }] }), access: 'brokers' },
  { path: '/admin/brokers/shares', element: <BrokerOps />, access: 'brokers' },
  { path: '/admin/brokers/shares/:id', element: d('brokerShareEvent', '/admin/brokers/shares'), access: 'brokers' },
  { path: '/admin/brokers/messages/:id', element: d('brokerShareEvent', '/admin/brokers/shares'), access: 'brokers' },
  { path: '/admin/brokers/settings', element: <BrokerOps />, access: 'brokers' },

  // ── Admin tools
  { path: '/admin', element: <Overview />, access: 'adminOverview', nav: { group: 'operations', label: S.desk.opsTitle } },
  { path: '/admin/support', element: <Navigate to="/staff/queue" replace />, access: 'support' },
  { path: '/admin/pipeline', element: <Pipeline />, access: 'verification' },
  { path: '/admin/boundary', element: <Boundary />, access: 'boundary', nav: { group: 'operations', label: S.desk.boundary } },
  { path: '/admin/boundary/:id', element: d('boundaryGeometry', '/admin/boundary'), access: 'boundary' },
  { path: '/admin/boundary/media', element: <Boundary />, access: 'boundary' },
  { path: '/admin/boundary/media/:id', element: d('mediaAsset', '/admin/boundary/media'), access: 'boundary' },
  { path: '/admin/crm', element: <Crm />, access: 'crm', nav: { group: 'operations', label: S.nav.adminCrm } },
  { path: '/admin/crm/:id', element: d('buyerLead', '/admin/crm', { related: [{ entity: 'buyerRequirement', foreignKey: 'leadId', title: S.admin.tabRequirements, columns: ['districtId', 'budgetMax', 'status'], detailPath: '/admin/crm/requirements/:id' }, { entity: 'leadFollowUp', foreignKey: 'leadId', title: S.admin.tabFollowUps, columns: ['note', 'nextContactAt'], detailPath: '/admin/crm/follow-ups/:id' }] }), access: 'crm' },
  { path: '/admin/crm/requirements', element: <Crm />, access: 'crm' },
  { path: '/admin/crm/requirements/:id', element: d('buyerRequirement', '/admin/crm/requirements', { canEdit: true, related: [{ entity: 'leadListingMatch', foreignKey: 'requirementId', title: S.admin.tabMatches, columns: ['listingId', 'createdAt'] }] }), access: 'crm' },
  { path: '/admin/crm/follow-ups', element: <Crm />, access: 'crm' },
  { path: '/admin/crm/follow-ups/:id', element: d('leadFollowUp', '/admin/crm/follow-ups'), access: 'crm' },
  { path: '/admin/crm/interest', element: <Crm />, access: 'crm' },
  { path: '/admin/crm/interest/:id', element: d('interestLead', '/admin/crm/interest'), access: 'crm' },
  { path: '/admin/crm/matches', element: <Crm />, access: 'crm' },
  { path: '/admin/site-visits', element: <SiteVisits />, access: 'siteVisits', nav: { group: 'operations', label: S.desk.visits } },
  { path: '/admin/site-visits/settings', element: <SettingsPage title={S.ops.siteVisitSettingsTitle} subtitle={S.ops.siteVisitSettingsBody} fields={['visitUnconfirmedFlagHours', 'visitNoOutcomeFlagHours']} backTo="/admin/site-visits" />, access: 'settings' },
  { path: '/admin/site-visits/changes', element: <SiteVisits />, access: 'siteVisits' },
  { path: '/admin/site-visits/changes/:id', element: d('siteVisitChangeRequest', '/admin/site-visits/changes'), access: 'siteVisits' },
  { path: '/admin/site-visits/:id', element: d('siteVisit', '/admin/site-visits', { related: [{ entity: 'siteVisitIssue', foreignKey: 'visitId', title: S.admin.tabIncidents, columns: ['type', 'holdDecision', 'flaggedAt'] }] }), access: 'siteVisits' },
  { path: '/admin/site-visits/:id/outcome', element: <VisitOutcome />, access: 'siteVisits' },
  { path: '/admin/ai', element: <AiAssist />, access: 'ai', nav: { group: 'admin', label: S.desk.ai } },
  { path: '/admin/ai/features/:id', element: d('aiGuardrail', '/admin/ai', { canEdit: true }), access: 'aiAdmin' },
  { path: '/admin/ai/suggestions', element: <AiAssist />, access: 'ai' },
  { path: '/admin/ai/suggestions/:id', element: d('aiSuggestion', '/admin/ai/suggestions', { related: [{ entity: 'aiSignal', foreignKey: 'suggestionId', title: S.admin.tabSuggestions, columns: ['signalType', 'sourceFamily'] }] }), access: 'ai' },
  { path: '/admin/ai/suppressions', element: <AiAssist />, access: 'aiAdmin' },
  { path: '/admin/ai/suppressions/:id', element: d('aiSuppression', '/admin/ai/suppressions'), access: 'aiAdmin' },
  { path: '/admin/ai/incidents', element: <AiAssist />, access: 'ai' },
  { path: '/admin/ai/incidents/:id', element: d('aiIncident', '/admin/ai/incidents'), access: 'ai' },
  { path: '/admin/ai-assist', element: <Navigate to="/admin/ai" replace />, access: 'ai' },
  { path: '/admin/payments', element: <Payments />, access: 'payments', nav: { group: 'operations', label: S.desk.payments } },
  { path: '/admin/payments/orders/:id', element: d('paidServiceOrder', '/admin/payments', { related: [{ entity: 'paymentTransaction', foreignKey: 'orderId', title: S.admin.tabTransactions, columns: ['status', 'initiatedAt'] }, { entity: 'refundCase', foreignKey: 'orderId', title: S.admin.tabRefunds, columns: ['status', 'reason'] }] }), access: 'payments' },
  { path: '/admin/payments/refunds', element: <Payments />, access: 'payments' },
  { path: '/admin/payments/refunds/:id', element: d('refundCase', '/admin/payments/refunds'), access: 'payments' },
  { path: '/admin/payments/packages', element: <Payments />, access: 'payments' },
  { path: '/admin/payments/packages/:id', element: d('servicePackage', '/admin/payments/packages', { canEdit: true }), access: 'finance' },
  { path: '/admin/payments/transactions', element: <Payments />, access: 'payments' },
  { path: '/admin/payments/transactions/:id', element: d('paymentTransaction', '/admin/payments/transactions'), access: 'payments' },
  { path: '/admin/complaints', element: <Complaints />, access: 'complaints', nav: { group: 'operations', label: S.desk.complaints } },
  { path: '/admin/complaints/knowledge', element: <Complaints />, access: 'complaints' },
  { path: '/admin/complaints/knowledge/:id', element: d('knowledgeArticle', '/admin/complaints/knowledge'), access: 'complaints' },
  { path: '/admin/complaints/:id', element: d('complaint', '/admin/complaints', { related: [{ entity: 'complaintNote', foreignKey: 'complaintId', title: S.admin.tabKnowledge, columns: ['body', 'createdAt'] }, { entity: 'complaintParty', foreignKey: 'complaintId', title: S.admin.tabIncidents, columns: ['role', 'userId'] }] }), access: 'complaints' },
  { path: '/admin/monitoring', element: <MonitoringOps />, access: 'monitoring', nav: { group: 'operations', label: S.desk.monitoring } },
  { path: '/admin/monitoring/plans/:id', element: d('monitoringSubscription', '/admin/monitoring', { related: [{ entity: 'fieldReport', foreignKey: 'subscriptionId', title: S.admin.tabReports, columns: ['reportKind', 'visitDate', 'adminStatus'], detailPath: '/admin/monitoring/reports/:id' }] }), access: 'monitoring' },
  { path: '/admin/monitoring/reports', element: <MonitoringOps />, access: 'monitoring' },
  { path: '/admin/monitoring/reports/:id', element: d('fieldReport', '/admin/monitoring/reports'), access: 'monitoring' },
  { path: '/admin/monitoring/alerts', element: <MonitoringOps />, access: 'monitoring' },
  { path: '/admin/monitoring/alerts/:id', element: d('encroachmentAlert', '/admin/monitoring/alerts'), access: 'monitoring' },
  { path: '/admin/monitoring/tasks', element: <MonitoringOps />, access: 'monitoring' },
  { path: '/admin/monitoring/tasks/:id', element: d('monitoringFieldTask', '/admin/monitoring/tasks'), access: 'monitoring' },
  { path: '/admin/monitoring/areas', element: <MonitoringOps />, access: 'monitoring' },
  { path: '/admin/monitoring/areas/:id', element: d('monitoringServiceArea', '/admin/monitoring/areas', { canEdit: true }), access: 'monitoring' },
  { path: '/admin/monitoring/settings', element: <SettingsPage title={S.ops.monitoringSettingsTitle} subtitle={S.ops.monitoringSettingsBody} fields={['monitoringPlansPerAgent']} backTo="/admin/monitoring" />, access: 'settings' },
  { path: '/admin/access', element: <Access />, access: 'access', nav: { group: 'admin', label: S.desk.access } },
  { path: '/admin/access/requests/new', element: <EntityCreatePage entity="permissionChangeRequest" backTo="/admin/access" title={S.staff.accessTitle} fields={['employeeId', 'fromRole', 'toRole', 'reason']} fixed={{ status: 'PENDING', changeType: 'ROLE_CHANGE' }} donePath="/admin/access/requests/:id" />, access: 'access' },
  { path: '/admin/access/requests/:id', element: d('permissionChangeRequest', '/admin/access'), access: 'access' },
  { path: '/admin/access/roles', element: <Access />, access: 'access' },
  { path: '/admin/access/roles/:id', element: d('role', '/admin/access/roles'), access: 'access' },
  { path: '/admin/access/matrix', element: <Access />, access: 'access' },
  { path: '/admin/access/incidents/:id', element: d('accessIncident', '/admin/access'), access: 'access' },
  { path: '/admin/notifications', element: <Access />, access: 'access' },
  { path: '/admin/notifications/:id', element: d('notification', '/admin/notifications'), access: 'access' },
  { path: '/admin/analytics', element: <Access />, access: 'access' },
  { path: '/admin/analytics/:id', element: d('analyticsEvent', '/admin/analytics'), access: 'access' },
  { path: '/admin/audit-log', element: <AuditLogSearch />, access: 'access', nav: { group: 'admin', label: S.ops.auditSearchTitle } },
  { path: '/admin/partners', element: <Partners />, access: 'partners', nav: { group: 'admin', label: S.desk.partners } },
  { path: '/admin/partners/all', element: <Partners />, access: 'partners' },
  { path: '/admin/partners/referrals/new', element: <EntityCreatePage entity="partnerReferral" backTo="/admin/partners" title={S.admin.tabReferrals} fixed={{ status: 'NEED_OPEN' }} donePath="/admin/partners/referrals/:id" />, access: 'partners' },
  { path: '/admin/partners/referrals/:id', element: d('partnerReferral', '/admin/partners', { related: [{ entity: 'referralConsent', foreignKey: 'referralId', title: S.ops.consentTitle, columns: ['decision', 'decidedAt', 'expiresAt'] }] }), access: 'partners' },
  { path: '/admin/partners/incidents', element: <Partners />, access: 'partners' },
  { path: '/admin/partners/incidents/:id', element: d('partnerIncident', '/admin/partners/incidents'), access: 'partners' },
  { path: '/admin/partners/:id', element: d('partner', '/admin/partners/all', { related: [{ entity: 'partnerContact', foreignKey: 'partnerId', title: S.admin.tabPartners, columns: ['name', 'role'] }, { entity: 'partnerReview', foreignKey: 'partnerId', title: S.admin.tabReferrals, columns: ['decision', 'reviewedAt'] }] }), access: 'partners' },
  { path: '/consent/:referralId', element: <Consent />, access: 'account' },
  { path: '/admin/find', element: <FindAnything />, access: 'adminOverview', nav: { group: 'operations', label: S.desk.find } },
  { path: '/admin/find/lead', element: <FindLead />, access: 'crm' },
  { path: '/admin/devices', element: <Devices />, access: 'adminOverview' },
]

const NAV: NavItem[] = ROUTES.filter((r) => r.nav).map((r) => ({ path: r.path, label: r.nav!.label, group: r.nav!.group, roles: ACCESS[r.nav!.show ?? r.access] }))

/** Every registered path — used by the screen catalog contract test. */
export const ROUTE_PATHS: readonly string[] = ROUTES.map((r) => r.path)

export default function App() {
  return (
    <HashRouter>
      <AppShell nav={NAV}>
        <Suspense fallback={<Loader className="py-s12" />}>
          <Routes>
            {ROUTES.map((r) => (
              <Route key={r.path} path={r.path} element={<RequireRole roles={ACCESS[r.access]}>{r.element}</RequireRole>} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AppShell>
    </HashRouter>
  )
}
