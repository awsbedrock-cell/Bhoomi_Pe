# BhoomiPe — web, mobile and desktop

Three apps over **one shared contract**, built from the BhoomiPe Phase 1 Product Requirements Documents, the **BhoomiPe
onboarding prototype** (look and screens) and the **BhoomiPe project hub** (flows, 256 pages, 51 journeys, tables and fields, business
rules), following the [`static-site-creation`](https://bitbucket.org/nsaxena/nishified-skills/src/main/static-site-creation/SKILL.md)
skill **v2.5.0** so they can be lifted into the white-label platform. Every screen's data is an **entity mockup** (typed
model + rows + field validations + declarative business rules) in `src/data/`, named after the hub's tables.

`PLATFORM_CONFIG.targets = ['web', 'mobile', 'desktop']` (`src/config/platform.ts`):

| App | Folder | Stack | Route map |
|---|---|---|---|
| Web | `apps/web` | Vite + React 19 + Tailwind | `src/App.tsx` (react-router, 256 routes) |
| Mobile | `apps/mobile` | Expo 58 + React Native 0.88 + expo-router + NativeWind | `app/` (256 route files, generated from the web route map) |
| Desktop | `apps/desktop` | Electron 45, shell over the `apps/web` build | the web route map |

The shared contract at the repo root `src/` (entities, rules, store, session, sign-up/OTP engine, strings, brand, access,
navigation, icons, env) is identical on every app; each app imports it as `@shared/…`. `tokens.css` at the root is the
one design truth: web/desktop map it in `tailwind.config.ts`, mobile reads it in `tailwind.config.js` (NativeWind).

## Requirements coverage

`REQUIREMENTS_COVERAGE.md` lists all 230 FRs from the PRD set with their status (Done / Stand-in / Partial / Deferred) and where each one lives in the site. Regenerate it after changes and keep it honest.

## Sample data

1004 sample rows across the entities below, all in `src/data` (one file per entity). Rural and peri-urban land across India: listings in 8 demo districts of Odisha, Karnataka, Andhra Pradesh, Telangana and Tamil Nadu with local land units, plot-number styles and listing languages; owners (some field-agent assisted), local brokers, buyers, visits, deals, payments, complaints and monitoring. The 76 tables added from the project hub carry generated demo rows (3 each) that reference real records. `npm run check:data` checks every row against its rules and every reference.

## Run

One install at the root (npm workspaces), then run any app:

```bash
npm i
npm run dev:web        # web   → http://localhost:5173
npm run dev:mobile     # mobile → Expo dev server: press a (Android), i (iOS) or w (web); or scan the QR code with Expo Go
npm run dev:desktop    # desktop → builds the web app and opens it in an Electron window
npm run build          # every app
npm test               # every app's tests
npm run lint           # every app (web also lints the shared src/)
bash validate.sh       # static-site-creation gate for all three targets (also runs on every commit via .githooks)
```

Per app (each folder also runs on its own: `cd apps/<app> && npm run dev`):

```bash
# apps/web
npm run test:e2e       # after build: every page at 360, 768 and 1280, every part, and every journey (system Chrome; CHROME_PATH to override)
npm run check:data     # every sample row against its entity rules + every reference resolves
# apps/mobile
npm run build          # expo export for Android, iOS and web (JS bundles; native store builds need EAS or Android Studio/Xcode)
npm run test:e2e       # after build: every page at 360 and 768, every part, and every journey by tapping
npm run tokens         # regenerate src/theme/colors.ts from tokens.css
# apps/desktop
npm run test:e2e       # after build: the preload bridge, every page at 1024 and 1440, and every journey in real Electron windows
npm run package:win    # Windows installer via electron-builder (run on Windows)
```

After cloning, enable the commit gate once: `git config core.hooksPath .githooks`.

Web uses hash routing (`/#/search`), so `apps/web/dist/` works on any static host, including GitHub Pages; the desktop
app loads the same build from disk.

### Demo personas

There is no backend yet. The **Menu** drawer switches between demo personas (guest, buyer, seller, broker and each
Phase 1 employee role). The sign-up flow (`/#/welcome` → `/#/signup/language` …) creates real accounts in the
in-browser store (demo OTP: any 6 digits except `000000`; the OTP limits — 10-minute code, 5 SMS / 3 calls per hour,
15-minute lock after 5 wrong tries — are real). Data persists in browser storage under `app:*` through the injected
persist backend; **Reset demo data** restores the seed rows.

## Pages and journeys

Every page is one data file in `src/pages/<id>.json` (route, who may open it, layout, parts); all three apps draw the same
files, each with its own parts in `apps/<app>/src/components`. The approved plan is `business/contract.json` (256 pages,
51 journeys); `business/tracker.md` shows what is verified on which app. The walks of the journeys are in `scripts/journeys`:

```bash
node scripts/check-app.mjs web|mobile|desktop             # everything of one built app
node scripts/walk-journeys.mjs --target web --only <id>   # one journey
node scripts/open-pages.mjs --target mobile --only <id>   # one page
```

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
package.json           npm workspaces (apps/*) + dev:web / dev:mobile / dev:desktop
tokens.css             design truth — prototype palette (logo blue, logo orange, cream canvas), fonts, radius, spacing; dark = .dark overrides
src/                   SHARED CONTRACT (all apps, imported as @shared/…)
  config/              platform.ts (PLATFORM_CONFIG), brand.ts, env.ts (platform-neutral env), access.ts (route RBAC), navigation.ts (phone tabs),
                       staffDesk.ts, icons.ts (icon paths), statusTones.ts, imagery.ts, auth.ts, mapFrame.ts
  strings/en.ts        all user-facing copy
  data/                entity mockups — one file per entity (type + rows + spec + meta.table + transitions + rules); screen.ts = hub screen catalog
  store/               registry, store (CRUD + transitions + audit), session, onboarding (sign-up draft + OTP rules), workflows
  lib/                 persist.ts (storage seam, injected backend), api.ts (API seam + pending counter), validation.ts (canonical, verbatim),
                       rules.ts (workflow layer on the canonical engine), entity.ts, labels.ts, format.ts, clock.ts
  platform/live.ts     platform backend bridge (generated by the platform importer — do not edit)
apps/web/              Vite + React: src/App.tsx (route map), pages/, components/ (ui kit, entity screens, layout…), lib/dom.ts (DOM seam),
                       bootstrap.ts + env-setup.ts (localStorage backend, VITE_* env), tests/ (vitest layers), scripts/ (e2e, data check)
apps/mobile/           Expo: app/ (expo-router route map, generated), src/screens (RouteScreen, HubScreen, entity screens, custom/ native screens),
                       src/components (RN ui kit, BottomBar, Guard), src/lib/platform.ts (AsyncStorage + Linking seam), src/lib/images.ts,
                       src/theme/colors.ts (generated from tokens.css), assets/, tests/, scripts/ (routes, tokens, e2e)
apps/desktop/          Electron: electron/main.ts (window, menu, lifecycle), electron/preload.ts (desktopApi only), config/desktop.ts,
                       lib/desktop.ts (renderer seam), scripts/ (copy-renderer, launch check), tests/
.agents/skills/        static-site-creation v2.0.0 + validator (repo-level copy)
validate.sh / .ps1, .githooks/   the skill's gate, run on every commit (core.hooksPath=.githooks)
```

## Dependencies (pinned)

| App | Package | Version |
|---|---|---|
| all | react, react-dom | 19.3.0 (one copy, shared by web and mobile) |
| all | typescript, eslint, typescript-eslint, vitest | 5.9.3, 9.39.5, 8.76.0, 5.1.2 |
| web | react-router-dom, vite, @vitejs/plugin-react, tailwindcss, postcss, autoprefixer | 7.18.8, 6.4.6, 4.7.0, 3.4.19, 8.5.35, 10.7.1 |
| web | jsdom, @testing-library/react, tsx, playwright | 27.0.1, 16.3.2, 4.23.12, 1.63.0 |
| mobile | expo, expo-router, react-native, react-native-web | 58.1.5, 58.1.2, 0.88.2, 0.21.4 |
| mobile | nativewind, react-native-reanimated, react-native-worklets, react-native-svg | 4.2.7, 4.7.1, 0.13.3, 15.16.0 |
| mobile | @react-native-async-storage/async-storage, react-native-safe-area-context, react-native-screens | 2.2.0, 5.11.1, 4.31.0 |
| desktop | electron, electron-builder | 45.8.2, 26.18.0 |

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

- **Share links in the apps:** the phone builds need `EXPO_PUBLIC_PUBLIC_BASE_URL` and the desktop build needs `VITE_PUBLIC_BASE_URL` (the address of the website). Without it a shared text has no link.
- **Languages:** every text is in English, Hindi and Odia (`src/strings/hi.ts`, `src/strings/or.ts`). Except for the texts of the prototype they were translated by machine: a native speaker should read them, and your legal team the consent and legal texts.
- **Not in the plan, so not built:** a page with the Terms and the Privacy Policy; a fixed-amount due point for commission rules; stored 30-day demand counts.
- **Demo limits:** a video is kept as one still picture on the web; the SMS to an old number is only logged; the 500 m photo distance and all prices and plans are sample values.
- **Mobile store builds:** `npm run build` makes the Android/iOS JavaScript bundles and the web export. APK/IPA store builds need EAS Build or Android Studio/Xcode, and have not been made or run on a device.
- **Desktop installer:** `npm run package:win` (electron-builder) is configured but was not run. The app itself was opened and walked on Windows.
- **Mobile dark mode:** not wired yet (web has it through token overrides).
- **Canonical validator bug (flag for the skills repo):** `lib/validation.ts` `phone` strips a leading `91` even from a 10-digit number, so valid mobiles starting with 91 (e.g. 9123456780) are refused on every app. The file is copied verbatim, so the fix belongs in nishified-skills.
- Phase 1 district / taluka list not yet shared (Search & Browse Q-001) — `data/geography.ts` holds demo states and districts matching the PRD languages (sign-up English, Hindi, Odia; share cards also Kannada, Telugu, Tamil). Replace with the real list.
- `property_type` and `land_size_unit` enum values are open in the PRD — working values in `data/listing.ts`.
- Package prices and commission percentages are not set in the PRDs — demo values in `data/servicePackage.ts`, `data/commissionRule.ts`.
- Final employee permission matrix is open (User Onboarding DEP-004) — `config/access.ts` is the working matrix.
- Sign-in in demo mode: "Continue with Google" signs in directly as the demo seller (Ramesh Sahoo) and "Staff: sign in with company login" directly as the demo admin — no account list. Live mode uses the real platform sign-in (see Live mode). Note PRD PD-009 specifies phone + OTP for customers and company SSO for staff; Google sign-in was added on request. Other roles: Menu → Demo persona.
- Imagery: the prototype uses illustrations; the site keeps real photos where a photo helps (sign-in, dashboard, listing covers). Sign-in and dashboard photos are from Unsplash (Unsplash License, free for commercial use; each one picked to match the text beside it and the rural Indian audience, credits and places in `src/config/imagery.ts`). The map base and listing photos are USDA NAIP aerial photographs (public domain) used as labelled stand-ins. TODO(real): replace with BhoomiPe’s own photography of Odisha land, owners and team, and each plot’s own photos.
- Map tiles: the plot map is schematic until a map provider is chosen; boundary display rules are already enforced.
- Skill flag: the canonical `lib/validation.ts` phone validator strips a leading `91` even from a bare 10-digit number,
  so valid mobiles starting with 91 are rejected. Kept verbatim per the skill; fix belongs in the skills repo.
- Rule engine: all conditions now run on the canonical engine in `lib/validation.ts` (copied verbatim). The canonical engine has no state machines, cross-record guards, effects, date or field-to-field operators, so `lib/rules.ts` keeps those as a workflow layer that rewrites each condition into canonical form before evaluating it. Flag for the skills repo: add these to the canonical `lib/` so the workflow layer can go.
- Later-phase hub tables (35: marketplace directory, pricing, imagery) are not entities yet — they belong to the deferred PRDs (`/#/roadmap`).
- Hub gaps carried as site-only entities: User fields (the hub defines none — `account`), commission rules and payouts, lead-routing settings (the hub says no tables are defined), sign-up / visit / monitoring settings (`appSetting`) and assisted invitations (`invite`).
- Generated rows for the 76 hub tables are demo data; enum values the hub leaves open are free text (`TODO(real)` in each file).
- Codex install: the skill's AUTO-INSTALL also sets `[features] skills = true` in `~/.codex/config.toml`; that is a machine setting outside this repo and was not changed.
