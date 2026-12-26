# BhoomiPe — Phase 1 static site

A React + Tailwind web app built from the BhoomiPe Phase 1 Product Requirements Documents, the **BhoomiPe onboarding
prototype** (look and screens) and the **BhoomiPe project hub** (flows, 192 screens, tables and fields, business rules),
following the [`static-site-creation`](https://bitbucket.org/nsaxena/nishified-skills/src/main/static-site-creation/SKILL.md)
skill **v2.0.0** so it can be lifted into the white-label platform: every screen's data is an **entity mockup** (typed
model + rows + field validations + declarative business rules) in `src/data/`, named after the hub's tables.

`PLATFORM_CONFIG.targets = ['web']` (`src/config/platform.ts`). The prototype is phone-first, so the web app is
phone-first too (bottom tab bar on phones, top bar on wider screens); a mobile target can be added later as
`apps/mobile` on the Expo profile without changing the shared contract in `src/`.

## Requirements coverage

`REQUIREMENTS_COVERAGE.md` lists all 230 FRs from the PRD set with their status (Done / Stand-in / Partial / Deferred) and where each one lives in the site. Regenerate it after changes and keep it honest.

## Sample data

1004 sample rows across the entities below, all in `src/data` (one file per entity). Rural and peri-urban land across India: listings in 8 demo districts of Odisha, Karnataka, Andhra Pradesh, Telangana and Tamil Nadu with local land units, plot-number styles and listing languages; owners (some field-agent assisted), local brokers, buyers, visits, deals, payments, complaints and monitoring. The 76 tables added from the project hub carry generated demo rows (3 each) that reference real records. `npm run check:data` checks every row against its rules and every reference.

## Run

```bash
npm i
npm run dev          # local dev server
npm run build        # typecheck + production build into dist/
npm run lint         # eslint, zero warnings allowed
npm test             # vitest: tests/unit, component, integration, contract, crud, auth, rbac, business
npm run test:e2e     # after build: Playwright flows + every route per persona (uses system Chrome; CHROME_PATH to override)
node scripts/e2e-screens.mjs   # after build: opens all 192 hub screens as their personas (--shots saves screenshots)
npm run check:data   # every sample row against its entity rules + every reference resolves
bash validate.sh     # static-site-creation v2 gate (also runs on every commit via .githooks)
```

After cloning, enable the commit gate once: `git config core.hooksPath .githooks`.

The site uses hash routing (`/#/search`), so `dist/` works on any static host, including GitHub Pages.

### Demo personas

There is no backend yet. The **Menu** drawer switches between demo personas (guest, buyer, seller, broker and each
Phase 1 employee role). The sign-up flow (`/#/welcome` → `/#/signup/language` …) creates real accounts in the
in-browser store (demo OTP: any 6 digits except `000000`; the OTP limits — 10-minute code, 5 SMS / 3 calls per hour,
15-minute lock after 5 wrong tries — are real). Data persists in browser storage under `app:*` through the injected
persist backend; **Reset demo data** restores the seed rows.

## Screens — every project-hub screen is a route (`src/App.tsx`)

All 192 screens in the BhoomiPe project hub (Business rules → Screens) are registered routes. The catalog with each screen's route, sample URL, demo persona, tables and rule ids is `src/data/screen.ts`; `tests/contract/screens.test.ts` checks every route exists and `node scripts/e2e-screens.mjs` opens every one in a browser as its persona.

**Sign-up** — Splash `/welcome` · Choose language `/signup/language` · Phone number `/signup/phone` · OTP code `/signup/otp` · Name and terms `/signup/name` · Buy or sell `/signup/intent` · Whose land is it `/signup/land` · Sign-ups paused `/signup/paused`

**Returning users** — Continue as `/continue-as` · Signed in on another phone `/signed-out/other-device` · Suspended account `/signed-out/suspended` · Updated terms `/terms/updated` · 12-month number check `/reverify` · Assisted invite `/invite/:inviteId` · Invite someone `/invite/new` · Invite sent `/invite/:inviteId/sent`

**Profile and account** — Profile `/account` · Add a journey `/account/journeys` · Change phone number `/account/phone` · Phone number changed `/account/phone/done` · Delete account `/account/delete` · Account deleted `/account/deleted` · Recover a lost number `/recover` · Recovery requested `/recover/requested`

**Selling** — Seller type `/sell/seller-type` · Seller address `/sell/address` · Seller space `/seller` · Aadhaar check `/seller/id-check` · Aadhaar check sent `/seller/id-check/sent` · Aadhaar check failed `/seller/id-check/failed` · Broker operating area `/sell/broker-area` · Broker space `/broker` · List land form `/seller/listings/new/:step` · Listing submitted `/seller/listings/:id/submitted` · Same plot listed twice `/seller/listings/duplicate` · Listing status `/seller/listings/:id` · Notifications `/notifications` · Edit listing `/seller/listings/:id/edit` · Owner's documents `/seller/documents` · Buyer demand `/seller/demand` · My lands `/seller/listings`

**Buying** — Home and search `/` · Property page `/listings/:id` · Saved plots `/buyer/saved` · Land not available `/listings/:id/unavailable` · Map of plots `/map` · Plot map `/listings/:id/map` · Shared link opened `/s/:shareId` · Request sent `/buyer/requests/:id/sent` · Financing details `/buyer/financing` · My visits `/buyer/visits` · My activity `/buyer/activity` · Document bundle and payment `/buyer/documents/:listingId` · Document request status `/buyer/document-requests/:id` · View a document `/buyer/documents/view/:requestId` · My deals `/buyer/deals` · Deal status `/buyer/deals/:id` · Record the agreed price `/deals/:id/agreed-price` · My land monitoring `/buyer/monitoring` · Field report `/buyer/monitoring/reports/:id` · Reels: what are you looking for `/reels/start` · Reels: questions `/reels/questions` · Reels `/reels`

**Broker** — Broker: my work `/broker/work` · Broker: my claims `/broker/claims` · Broker: record a claim `/broker/claims/new` · Broker: claim recorded `/broker/claims/:id/recorded` · Broker: claim details `/broker/claims/:id` · Broker: my deals `/broker/deals` · Broker: deal details `/broker/deals/:id` · Broker: my commission `/broker/payouts` · Broker: leads in my area `/broker/leads` · Broker: lead details `/broker/leads/:id` · Broker: my area `/broker/area` · Broker: share a plot `/broker/share`

**Field agent link** — Field agent link: who you are `/field-agent/join` · Field agent link: work details `/field-agent/join/work` · Field agent: waiting for Admin `/field-agent/waiting` · Field agent: approved `/field-agent/approved` · Field agent: rejected `/field-agent/rejected`

**Staff and admin** — Staff sign-in `/staff/sign-in` · Staff personal number `/staff/personal-number` · Staff home `/staff` · Staff work queue `/staff/queue` · Employees `/admin/employees` · New employee: role `/admin/employees/new/role` · New employee: details `/admin/employees/new/details` · New employee: access `/admin/employees/new/access` · New employee: review `/admin/employees/new/review` · New employee: created `/admin/employees/new/done` · Second Admin approvals `/admin/approvals` · Employee details `/admin/employees/:id` · Change employee access `/admin/employees/:id/access` · Customer accounts `/admin/accounts` · Customer account details `/admin/accounts/:id` · Field agent requests `/admin/field-agents` · Account recoveries `/admin/recoveries` · Staff audit log `/admin/audit` · Staff access switched off `/staff/access-off` · Staff session ended `/staff/session-ended` · KYC reviews `/admin/kyc` · KYC decision `/admin/kyc/:id` · Listing reviews `/admin/verification` · Listing verification decision `/admin/verification/:id` · Listing appeals `/admin/appeals` · Decide an appeal `/admin/appeals/:id` · Document sharing rules `/admin/sharing-rules` · High-demand listings `/admin/high-demand` · Buyer requests `/admin/buyer-requests` · Buyer request details `/admin/buyer-requests/:id` · Add a lead by hand `/admin/buyer-requests/new` · Document requests `/admin/document-requests` · Decide a document request `/admin/document-requests/:id` · Trust content list `/admin/trust-content` · Upload trust content `/admin/trust-content/new` · Review trust content `/admin/trust-content/:id` · Financing needs `/admin/financing` · Financing need details `/admin/financing/:id` · Financing demand report `/admin/financing/report` · Deals for support `/admin/deals` · Deal stage, checks and blockers `/admin/deals/:id` · Field reports and alerts `/admin/field-reports` · Review a report or alert `/admin/field-reports/:id` · Visit window setting `/admin/settings/visit-window` · Buyer's page as support sees it `/admin/accounts/:id/buyer-view`

**Broker desk for staff** — Broker desk `/admin/brokers` · Broker claims list `/admin/brokers/claims` · Decide a broker claim `/admin/brokers/claims/:id` · Broker disputes list `/admin/brokers/disputes` · Decide a broker dispute `/admin/brokers/disputes/:id` · Broker deals for staff `/admin/brokers/deals` · Change a broker deal `/admin/brokers/deals/:id` · Broker payouts `/admin/brokers/payouts` · Approve and record a payout `/admin/brokers/payouts/:id` · Commission rules `/admin/brokers/commission-rules` · Add a commission rule `/admin/brokers/commission-rules/new` · Commission rule details `/admin/brokers/commission-rules/:id` · Lead routing list `/admin/brokers/routing` · Lead routing details `/admin/brokers/routing/:id` · Broker shares and clicks `/admin/brokers/shares` · What a share card held `/admin/brokers/shares/:id` · Check a broker's message `/admin/brokers/messages/:id` · Broker settings `/admin/brokers/settings`

**Admin tools** — Operations desk `/admin` · Internal pipeline `/admin/pipeline` · Boundary and photo reviews `/admin/boundary` · Review a boundary and photos `/admin/boundary/:id` · Field check list `/field/checks` · Field check: send boundary and photos `/field/checks/:id` · Buyer follow-up list `/admin/crm` · Buyer lead details `/admin/crm/:id` · What the buyer wants `/admin/crm/requirements/:id` · Match land to a buyer `/admin/crm/matches` · Site visits list `/admin/site-visits` · Site visit details `/admin/site-visits/:id` · Record a visit outcome `/admin/site-visits/:id/outcome` · Site visit settings `/admin/site-visits/settings` · AI suggestions for a review `/admin/verification/:id/ai` · AI safety rules overview `/admin/ai` · Approve or switch off an AI feature `/admin/ai/features/:id` · Hide AI suggestions `/admin/ai/suppressions` · AI corrections and incidents `/admin/ai/incidents` · Payments list `/admin/payments` · Order details `/admin/payments/orders/:id` · Decide a refund `/admin/payments/refunds/:id` · Packages and prices `/admin/payments/packages` · My payment `/buyer/payments/:id` · Complaints list `/admin/complaints` · Complaint details `/admin/complaints/:id` · Support articles and run books `/admin/complaints/knowledge` · Monitoring plans list `/admin/monitoring` · Monitoring plan details `/admin/monitoring/plans/:id` · Review a monitoring report `/admin/monitoring/reports/:id` · Review an encroachment alert `/admin/monitoring/alerts/:id` · My field tasks `/field/tasks` · Do a field task `/field/tasks/:id` · Monitoring settings `/admin/monitoring/settings` · Access requests `/admin/access` · Decide an access request `/admin/access/requests/:id` · Ask for an access change `/admin/access/requests/new` · What a role can do `/admin/access/roles/:id` · Access incident `/admin/access/incidents/:id` · Audit log search and export `/admin/audit-log` · Partner referrals list `/admin/partners` · Referral details `/admin/partners/referrals/:id` · Partner details `/admin/partners/:id` · New referral `/admin/partners/referrals/new` · Partner incident `/admin/partners/incidents/:id` · Customer consent `/consent/:referralId` · Find anything `/admin/find` · Check a buyer lead `/admin/find/lead` · Phone and desktop `/admin/devices`

Extra routes beyond the hub list: `/search`, `/login` (direct Google / staff demo sign-in), `/dashboard`, `/roadmap` (later-phase features), `/field/assisted-signup`, and the record pages behind every staff list tab (each tab and each record has its own route).

## Entities

135 entities, one file each in `src/data/`. `table` is the table name in the project hub (Tables and fields); entities with no hub table are site-only (demo personas, roadmap, analytics, notifications, settings, invitations, the screen catalog, and commission/routing data the hub says has no table yet). Business rules are data on each entity: `transitions` (state machines with actors, guards, inputs and auto-set fields) and `rules` (guard / set / compute), each with the PRD reference it comes from.

| Entity | Hub table | Label | Rows | Transitions | Rules |
|---|---|---|---|---|---|
| `account` | User | Account | 24 | 6 | 2 |
| `aiGuardrail` | AiGuardrailConfig | AI guardrail | 3 | 2 | 1 |
| `aiSuggestion` | AiSuggestion | AI suggestion | 3 | 4 | 2 |
| `analyticsEvent` | — | Analytics event | 42 | 0 | 0 |
| `attributionClaim` | AttributionClaim | Attribution claim | 9 | 3 | 3 |
| `attributionDispute` | AttributionDispute | Attribution dispute | 2 | 9 | 1 |
| `auditLog` | AuditEvent | Audit entry | 4 | 0 | 0 |
| `boundaryGeometry` | BoundaryGeometry | Boundary | 27 | 0 | 7 |
| `broker` | BrokerProfile | Broker | 6 | 13 | 2 |
| `brokerShareEvent` | BrokerShareEvent | Share event | 5 | 3 | 1 |
| `buyerLead` | BuyerLead | Buyer lead | 25 | 5 | 4 |
| `buyerRequirement` | BuyerRequirement | Buyer requirement | 2 | 0 | 2 |
| `commissionPayout` | — | Commission payout | 2 | 6 | 0 |
| `commissionRule` | — | Commission rule | 2 | 2 | 2 |
| `completionItem` | — | Completion score item | 10 | 0 | 1 |
| `complaint` | Complaint | Complaint | 9 | 5 | 7 |
| `deal` | Deal | Deal | 5 | 10 | 2 |
| `demandSnapshot` | DemandMaterialisedView | Demand snapshot | 22 | 0 | 3 |
| `documentAccessRequest` | DocumentAccessRequest | Document access request | 8 | 4 | 1 |
| `documentSharingRule` | ShareProfile | Sharing rule | 7 | 0 | 1 |
| `employee` | UserRoleAssignment | Employee | 13 | 6 | 3 |
| `fieldCheckTask` | FieldCheckTask | Field check task | 2 | 3 | 0 |
| `fieldReport` | FieldReport | Field report | 4 | 2 | 2 |
| `financingNeed` | FinancingNeedRecord | Financing need | 5 | 3 | 2 |
| `geography` | Geography | Geography | 30 | 0 | 1 |
| `interestLead` | InterestLead | Search interest | 2 | 0 | 1 |
| `knowledgeArticle` | KnowledgeArticle | Knowledge article | 3 | 2 | 0 |
| `leadFollowUp` | LeadFollowUp | Follow-up | 2 | 0 | 2 |
| `listing` | Listing | Listing | 32 | 16 | 8 |
| `listingDocument` | ListingDocument | Listing document | 65 | 2 | 3 |
| `mediaAsset` | MediaAsset | Media asset | 68 | 2 | 1 |
| `monitoringFieldTask` | MonitoringFieldTask | Monitoring visit | 3 | 3 | 1 |
| `monitoringSubscription` | MonitoringSubscription | Monitoring subscription | 4 | 5 | 1 |
| `moreInfoRequest` | MoreInfoRequest | More-info request | 1 | 2 | 1 |
| `notification` | — | Notification | 9 | 0 | 1 |
| `notifySubscription` | DocumentNotifySubscription | Notify-me request | 1 | 0 | 0 |
| `paidServiceOrder` | PaidServiceOrder | Paid service order | 9 | 10 | 2 |
| `partner` | Partner | Partner | 3 | 4 | 1 |
| `partnerIncident` | PartnerIncident | Partner incident | 2 | 2 | 0 |
| `partnerReferral` | PartnerReferral | Partner referral | 2 | 6 | 1 |
| `paymentTransaction` | PaymentTransaction | Payment transaction | 4 | 3 | 0 |
| `permissionChangeRequest` | PermissionChangeRequest | Permission change | 1 | 3 | 2 |
| `persona` | — | Persona | 14 | 0 | 0 |
| `refundCase` | RefundCase | Refund case | 2 | 6 | 0 |
| `roadmapItem` | — | Deferred capability | 3 | 3 | 0 |
| `routingSetting` | — | Routing settings | 1 | 0 | 1 |
| `role` | Role | Role | 15 | 0 | 0 |
| `savedListing` | SavedListing | Saved listing | 11 | 0 | 1 |
| `seller` | Seller | Seller | 9 | 9 | 3 |
| `servicePackage` | ServicePackage | Service package | 2 | 2 | 1 |
| `siteVisit` | SiteVisit | Site visit | 9 | 7 | 2 |
| `siteVisitChangeRequest` | SiteVisitChangeRequest | Visit change request | 1 | 1 | 1 |
| `transactionMilestone` | TransactionMilestone | Transaction milestone | 6 | 10 | 3 |
| `trustContent` | TrustContent | Trust content | 19 | 6 | 3 |
| `verificationDecision` | VerificationDecision | Verification decision | 4 | 0 | 1 |
| `verificationNextAction` | VerificationNextAction | Next action | 2 | 1 | 0 |
| `documentAuditLog` | DocumentAuditLog | Document audit log | 3 | 0 | 0 |
| `moreInfoResponse` | MoreInfoResponse | More info response | 3 | 0 | 0 |
| `listingMedia` | ListingMedia | Listing media | 3 | 0 | 0 |
| `kycReview` | KycReview | KYC review | 3 | 0 | 0 |
| `dealAuditLog` | DealAuditLog | Deal audit log | 3 | 0 | 0 |
| `attributionDisputeClaim` | AttributionDisputeClaim | Attribution dispute claim | 3 | 0 | 0 |
| `attributionDisputeAuditLog` | AttributionDisputeAuditLog | Attribution dispute audit log | 3 | 0 | 0 |
| `brokerShareClickEvent` | BrokerShareClickEvent | Broker share click event | 3 | 0 | 0 |
| `brokerKycDocument` | BrokerKycDocument | Broker KYC document | 3 | 0 | 0 |
| `brokerKycAuditLog` | BrokerKycAuditLog | Broker KYC audit log | 3 | 0 | 0 |
| `attributionAuditLog` | AttributionAuditLog | Attribution audit log | 3 | 0 | 0 |
| `milestoneTransitionLog` | MilestoneTransitionLog | Milestone transition log | 3 | 0 | 0 |
| `milestoneGateCheck` | MilestoneGateCheck | Milestone gate check | 3 | 0 | 0 |
| `gateCheckOverride` | GateCheckOverride | Gate check override | 3 | 0 | 0 |
| `milestoneBlocker` | MilestoneBlocker | Milestone blocker | 3 | 0 | 0 |
| `documentAccessAuditLog` | DocumentAccessAuditLog | Document access audit log | 3 | 0 | 0 |
| `documentDeliveryEvent` | DocumentDeliveryEvent | Document delivery event | 3 | 0 | 0 |
| `landmarkCache` | LandmarkCache | Landmark cache | 3 | 0 | 0 |
| `boundaryOverlapFlag` | BoundaryOverlapFlag | Boundary overlap flag | 3 | 0 | 0 |
| `mapInteractionEvent` | MapInteractionEvent | Map interaction event | 3 | 0 | 0 |
| `fieldReportPhoto` | FieldReportPhoto | Field report photo | 3 | 0 | 0 |
| `encroachmentAlert` | EncroachmentAlert | Encroachment alert | 3 | 0 | 0 |
| `recheckRequest` | RecheckRequest | Recheck request | 3 | 0 | 0 |
| `documentSummary` | DocumentSummary | Document summary | 3 | 0 | 0 |
| `buyerLeadRoutingEvent` | BuyerLeadRoutingEvent | Buyer lead routing event | 3 | 0 | 0 |
| `searchEvent` | SearchEvent | Search event | 3 | 0 | 0 |
| `listingImpressionEvent` | ListingImpressionEvent | Listing impression event | 3 | 0 | 0 |
| `buyerShareEvent` | BuyerShareEvent | Buyer share event | 3 | 0 | 0 |
| `buyerShareClickEvent` | BuyerShareClickEvent | Buyer share click event | 3 | 0 | 0 |
| `trustContentAuditLog` | TrustContentAuditLog | Trust content audit log | 3 | 0 | 0 |
| `aiSignal` | AiSignal | AI signal | 3 | 0 | 0 |
| `aiSuggestionView` | AiSuggestionView | AI suggestion view | 3 | 0 | 0 |
| `aiSuggestionAction` | AiSuggestionAction | AI suggestion action | 3 | 0 | 0 |
| `aiDecisionLink` | AiDecisionLink | AI decision link | 3 | 0 | 0 |
| `aiIncident` | AiIncident | AI incident | 3 | 0 | 0 |
| `aiSuppression` | AiSuppression | AI suppression | 3 | 0 | 0 |
| `aiAssistAuditLog` | AiAssistAuditLog | AI assist audit log | 3 | 0 | 0 |
| `complaintType` | ComplaintType | Complaint type | 3 | 0 | 0 |
| `complaintParty` | ComplaintParty | Complaint party | 3 | 0 | 0 |
| `complaintLink` | ComplaintLink | Complaint link | 3 | 0 | 0 |
| `complaintNote` | ComplaintNote | Complaint note | 3 | 0 | 0 |
| `complaintContact` | ComplaintContact | Complaint contact | 3 | 0 | 0 |
| `complaintDecision` | ComplaintDecision | Complaint decision | 3 | 0 | 0 |
| `outcomeTemplate` | OutcomeTemplate | Outcome template | 3 | 0 | 0 |
| `complaintKnowledgeLink` | ComplaintKnowledgeLink | Complaint knowledge link | 3 | 0 | 0 |
| `runBook` | RunBook | Run book | 3 | 0 | 0 |
| `reportIntake` | ReportIntake | Report intake | 3 | 0 | 0 |
| `complaintAuditLog` | ComplaintAuditLog | Complaint audit log | 3 | 0 | 0 |
| `complaintOutbox` | ComplaintOutbox | Complaint outbox | 3 | 0 | 0 |
| `leadListingMatch` | LeadListingMatch | Lead listing match | 3 | 0 | 0 |
| `partnerContact` | PartnerContact | Partner contact | 3 | 0 | 0 |
| `partnerReview` | PartnerReview | Partner review | 3 | 0 | 0 |
| `referralConsent` | ReferralConsent | Referral consent | 3 | 0 | 0 |
| `handoffPacket` | HandoffPacket | Handoff packet | 3 | 0 | 0 |
| `handoffAccessLog` | HandoffAccessLog | Handoff access log | 3 | 0 | 0 |
| `referralAuditLog` | ReferralAuditLog | Referral audit log | 3 | 0 | 0 |
| `referralOutbox` | ReferralOutbox | Referral outbox | 3 | 0 | 0 |
| `gatewayEvent` | GatewayEvent | Gateway event | 3 | 0 | 0 |
| `paymentAuditLog` | PaymentAuditLog | Payment audit log | 3 | 0 | 0 |
| `paymentOutbox` | PaymentOutbox | Payment outbox | 3 | 0 | 0 |
| `permission` | Permission | Permission | 3 | 0 | 0 |
| `rolePermission` | RolePermission | Role permission | 3 | 0 | 0 |
| `userPermissionGrant` | UserPermissionGrant | User permission grant | 3 | 0 | 0 |
| `auditSeal` | AuditSeal | Audit seal | 3 | 0 | 0 |
| `auditGap` | AuditGap | Audit gap | 3 | 0 | 0 |
| `auditExport` | AuditExport | Audit export | 3 | 0 | 0 |
| `accessIncident` | AccessIncident | Access incident | 3 | 0 | 0 |
| `monitoringServiceArea` | MonitoringServiceArea | Monitoring service area | 3 | 0 | 0 |
| `monitoringPlan` | MonitoringPlan | Monitoring plan | 3 | 0 | 0 |
| `monitoringInterest` | MonitoringInterest | Monitoring interest | 3 | 0 | 0 |
| `ownershipProofDocument` | OwnershipProofDocument | Ownership proof document | 3 | 0 | 0 |
| `monitoringAuditLog` | MonitoringAuditLog | Monitoring audit log | 3 | 0 | 0 |
| `monitoringOutbox` | MonitoringOutbox | Monitoring outbox | 3 | 0 | 0 |
| `siteVisitAuditLog` | SiteVisitAuditLog | Site visit audit log | 3 | 0 | 0 |
| `siteVisitIssue` | SiteVisitIssue | Site visit issue | 3 | 0 | 0 |
| `siteVisitOutbox` | SiteVisitOutbox | Site visit outbox | 3 | 0 | 0 |
| `appSetting` | — | Setting | 1 | 0 | 1 |
| `invite` | — | Invitation | 3 | 2 | 2 |
| `screen` | — | Screen | 192 | 0 | 0 |


## Layout

```
src/
  App.tsx              route map — the one place every screen is registered (code-split per route, Suspense → ui/Loader)
  bootstrap.ts         injects the web storage backend into lib/persist before anything reads storage
  tokens.css           design truth — prototype palette (logo blue, logo orange, cream canvas), fonts, radius, shadows; dark = .dark overrides
  config/              platform.ts (PLATFORM_CONFIG), brand.ts (re-brand here), access.ts (screen RBAC), navigation.ts (phone tabs),
                       staffDesk.ts (desk tiles), statusTones.ts, imagery.ts, auth.ts, mapFrame.ts
  strings/en.ts        all user-facing copy
  data/                entity mockups — one file per entity (type + rows + spec + meta.table + transitions + rules); screen.ts = hub screen catalog
  store/               registry, store (CRUD + transitions + audit + useLoaded through the API seam), session, onboarding (sign-up draft + OTP rules), workflows
  lib/                 persist.ts (storage seam, injected backend), api.ts (API seam + pending counter), dom.ts (DOM seam),
                       validation.ts (canonical, verbatim — validators + business rule engine), rules.ts (workflow layer on the canonical engine),
                       entity.ts (entity contract), format.ts, clock.ts
  components/ui/       kit: Button, Card, PageHeader, StatCard, Badge, Table, Tabs, Modal, Field, Alert, Stepper, Icon, Loader/Skeleton/TableSkeleton/StatSkeleton/CardSkeleton, TopProgress
  components/brand/    BrandLogo (the prototype logo, token colors)
  components/onboarding/ OnboardingFrame, ChoiceCard (prototype step screens)
  components/entity/   EntityScreen, EntityTable, EntityForm, RecordDetail, TransitionActions, EntityPages (list / detail / create routes)
  components/listing/  ListingCard, PlotMap, PhotoPlan, PinPicker
  components/operations/ OpsPanels, DeskTiles
  pages/               onboarding, account, sell, buy, buyer, seller, broker, fieldagent, field, staff, admin, public
tests/                 unit, component, integration, contract, crud, auth, rbac, business (vitest)
scripts/               smoke-test.mjs + e2e-screens.mjs (Playwright e2e), check-data.ts
.agents/skills/static-site-creation/   the skill v2.0.0 (canonical repo-level copy: SKILL.md, engines, hooks, gate, tests)
validate.sh / validate.ps1, .githooks/  the skill's gate, run on every commit (core.hooksPath=.githooks)
```

## Dependencies (pinned)

| Package | Version | Why |
|---|---|---|
| react, react-dom | 19.3.1 | UI |
| react-router-dom | 7.18.8 | explicit routing |
| tailwindcss | 3.4.19 | styling (config-file theme mapped to tokens.css) |
| postcss, autoprefixer | 8.5.35, 10.7.1 | Tailwind pipeline |
| vite, @vitejs/plugin-react | 6.4.6, 4.7.0 | dev server and build |
| typescript | 5.9.3 | types |
| eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals | 9.39.5, 9.39.5, 8.76.0, 5.2.0, 0.4.26, 16.5.0 | lint |
| @types/react, @types/react-dom | 19.3.4, 19.3.0 | types |
| playwright | 1.63.0 | e2e tests (driver only; uses system Chrome) |
| tsx | 4.23.12 | runs the sample-data check (`npm run check:data`) |
| vitest | 5.1.2 | test runner (`npm test`) |
| jsdom | 27.0.1 | DOM for component tests |
| @testing-library/react | 16.3.2 | component tests |

## Environment

See `.env.example`. All keys are optional and empty until the business supplies real values
(`VITE_SUPPORT_PHONE`, `VITE_SUPPORT_EMAIL`, `VITE_WHATSAPP_NUMBER`, `VITE_PUBLIC_BASE_URL`, `VITE_API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID`).

### Live mode (platform backend)

`src/platform/live.ts` (generated by the platform's `be/tools/import_bhoomi_pe.py` — do not edit) connects the site to the
platform backend when the page sets `window.ERP_LIVE = { api, auth, googleClientId }`. Without it the site runs on its bundled rows.

- Start-up: `hydrateLive()` loads every entity from `/api/<entity>` into the stored state (key `db:v4`, shared with `store/store.ts`); every store commit is mirrored back (POST/PUT/DELETE).
- Sign-in: Google uses GIS One Tap with FedCM and a rendered-button fallback → `/api/login/oauth`; staff use work email + password → `/api/login`; mobile OTP on `/signup/phone` and `/signup/otp` → `/api/login/otp/request` and `/verify` (the local hourly SMS limit still applies).
- Demo mode (no `ERP_LIVE`): Google and staff sign in directly as demo accounts, the OTP is checked locally. Bundled sample rows carry `SEED_VERSION` in `store/store.ts`; bump it when they change so returning demo visitors get them.

## Open items (TODO(real))

- Phase 1 district / taluka list not yet shared (Search & Browse Q-001) — `data/geography.ts` holds demo states and districts matching the PRD languages (sign-up English, Hindi, Odia; share cards also Kannada, Telugu, Tamil). Replace with the real list.
- `property_type` and `land_size_unit` enum values are open in the PRD — working values in `data/listing.ts`.
- Package prices and commission percentages are not set in the PRDs — demo values in `data/servicePackage.ts`, `data/commissionRule.ts`.
- Final employee permission matrix is open (User Onboarding DEP-004) — `config/access.ts` is the working matrix.
- Sign-in in demo mode: "Continue with Google" signs in directly as the demo seller (Ramesh Sahoo) and "Staff: sign in with company login" directly as the demo admin — no account list. Live mode uses the real platform sign-in (see Live mode). Note PRD PD-009 specifies phone + OTP for customers and company SSO for staff; Google sign-in was added on request. Other roles: Menu → Demo persona.
- Imagery: the prototype uses illustrations; the site keeps real photos where a photo helps (sign-in, dashboard, listing covers). Sign-in and dashboard photos are from Unsplash (Unsplash License, free for commercial use; each one picked to match the text beside it and the rural Indian audience, credits and places in `src/config/imagery.ts`). The map base and listing photos are USDA NAIP aerial photographs (public domain) used as labelled stand-ins. TODO(real): replace with BhoomiPe’s own photography of Odisha land, owners and team, and each plot’s own photos.
- Map tiles: the plot map is schematic until a map provider is chosen; boundary display rules are already enforced.
- Hindi and Odia strings: copy is English-only; add `strings/hi.ts` and `strings/od.ts` with the same shape.
- Skill flag: the canonical `lib/validation.ts` phone validator strips a leading `91` even from a bare 10-digit number,
  so valid mobiles starting with 91 are rejected. Kept verbatim per the skill; fix belongs in the skills repo.
- Rule engine: all conditions now run on the canonical engine in `lib/validation.ts` (copied verbatim). The canonical engine has no state machines, cross-record guards, effects, date or field-to-field operators, so `lib/rules.ts` keeps those as a workflow layer that rewrites each condition into canonical form before evaluating it. Flag for the skills repo: add these to the canonical `lib/` so the workflow layer can go.
- Later-phase hub tables (35: marketplace directory, pricing, imagery) are not entities yet — they belong to the deferred PRDs (`/#/roadmap`).
- Hub gaps carried as site-only entities: User fields (the hub defines none — `account`), commission rules and payouts, lead-routing settings (the hub says no tables are defined), sign-up / visit / monitoring settings (`appSetting`) and assisted invitations (`invite`).
- Generated rows for the 76 hub tables are demo data; enum values the hub leaves open are free text (`TODO(real)` in each file).
- Codex install: the skill's AUTO-INSTALL also sets `[features] skills = true` in `~/.codex/config.toml`; that is a machine setting outside this repo and was not changed.
