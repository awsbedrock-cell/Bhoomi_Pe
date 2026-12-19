# BhoomiPe — Phase 1 static site

A React + Tailwind static site built from the BhoomiPe Phase 1 Product Requirements Documents
(`Product-Requirements-Document` repo: user onboarding, 5 seller, 7 broker, 10 buyer, 12 admin and 3 deferred PRDs),
following the [`static-site-creation`](https://bitbucket.org/nsaxena/nishified-skills/src/main/static-site-creation/SKILL.md) skill
so it can be lifted into the white-label platform: every screen's data is an **entity mockup** (typed model + rows +
field validations + declarative business rules) in `src/data/`.

## Requirements coverage

`REQUIREMENTS_COVERAGE.md` lists all 230 FRs from the PRD set with their status (Done / Stand-in / Partial / Deferred) and where each one lives in the site. Regenerate it after changes and keep it honest.

## Sample data

580 sample rows across 56 record types, all in `src/data` (one file per record type). They follow the PRDs' audience — rural and peri-urban land across India: 32 listings (22 live) in 8 demo districts of Odisha, Karnataka, Andhra Pradesh, Telangana and Tamil Nadu, each with its local land unit (decimal, guntha, cent, acre), plot-number style (khata / survey / S.F. number) and listing language (Odia, Kannada, Telugu, Tamil) so share cards pick the right language; low-digital owners (some field-agent assisted), local brokers, buyers, visits, deals, payments, complaints and monitoring. `npm run check:data` checks every row against its record rules and that every reference points to a real record.

## Run

```bash
npm i
npm run dev          # local dev server
npm run build        # typecheck + production build into dist/
npm run lint         # eslint, zero warnings allowed
bash validate.sh     # static-site-creation gate (also runs on every commit via .githooks)
npm run test:smoke   # after build: renders every route per persona + PRD flow checks, 111 in all (uses system Chrome; CHROME_PATH to override)
npm run check:data   # every sample row against its entity rules + every reference resolves
```

After cloning, enable the commit gate once: `git config core.hooksPath .githooks`.

The site uses hash routing (`/#/search`), so `dist/` works on any static host, including GitHub Pages.

### Demo personas

There is no backend yet. The **Menu** drawer (top right) switches between demo personas (guest, buyer, seller,
broker and each Phase 1 employee role). The sign-up flow (`/#/signup`) creates real accounts in the in-browser store
(demo OTP: any 6 digits except `000000`). Data persists in browser storage under `app:*`; **Reset demo data** in the
menu restores the seed rows.

## Screens (all registered in `src/App.tsx`)

| Path | Screen | Who |
|---|---|---|
| `/` | Home | everyone |
| `/search` | Search & browse verified land (list / map) | everyone |
| `/listings/:id` | Property detail: facts, map, documents summary, trust content, request hub, save/share, report | everyone |
| `/login` | Sign in: Google, mobile OTP, staff company login | guests |
| `/signup` | Language → phone → OTP → name → intent | everyone |
| `/dashboard` | Role-aware dashboard | signed-in users |
| `/join-field-team` | External field agent access request (admin approves) | everyone |
| `/account` | Account, journeys, phone change, deletion request | account holders |
| `/roadmap` | Deferred (post-Phase 1) capabilities + activation | everyone |
| `/buyer/saved`, `/buyer/requests`, `/buyer/bookings`, `/buyer/financing`, `/buyer/monitoring` | Buyer journey | buyer, seller, broker |
| `/seller`, `/seller/listings`, `/seller/listings/new`, `/seller/listings/:id`, `/seller/listings/:id/edit`, `/seller/documents`, `/seller/demand` | Seller journey | seller |
| `/broker`, `/broker/claims`, `/broker/deals`, `/broker/payouts`, `/broker/share` | Broker journey | broker |
| `/admin`, `/admin/support`, `/admin/verification`, `/admin/verification/:id`, `/admin/kyc`, `/admin/boundary`, `/admin/documents`, `/admin/crm`, `/admin/site-visits`, `/admin/bookings`, `/admin/complaints`, `/admin/payments`, `/admin/monitoring`, `/admin/trust-content`, `/admin/brokers`, `/admin/partners`, `/admin/ai-assist`, `/admin/access` | Operations & administration | per `src/config/access.ts` |
| `/field/assisted-signup` | Field agent signs up an owner or broker (invitation until OTP) | field agent, admin |

## Layout

```
src/
  App.tsx              route map (the one place screens are registered)
  tokens.css           design truth — every color / radius / shadow / font / spacing var; dark = .dark overrides
  config/              brand.ts (re-brand here), access.ts (screen RBAC), statusTones.ts, imagery.ts, auth.ts, mapFrame.ts
  strings/en.ts        all user-facing copy
  data/                entity mockups — one file per entity (type + rows + spec + meta.transitions + meta.rules)
  store/               registry (all entities), store (CRUD + transitions + audit), session, workflows (cross-entity events)
  lib/                 persist.ts (storage seam), api.ts (API seam), dom.ts (DOM seam), validation.ts (canonical, verbatim),
                       rules.ts (declarative rules interpreter), entity.ts (entity contract), format.ts
  components/ui/       generic kit: Button, Card, PageHeader, StatCard, Badge, Table, Tabs, Modal, Field, Alert, Stepper…
  components/entity/   entity-driven widgets: EntityScreen, EntityTable, EntityForm, RecordModal, RecordDetail, TransitionActions, FieldInput/Value
  components/listing/  ListingCard, PlotMap, PhotoPlan, PinPicker
  components/deal/     AgreedPrice (record / dispute the agreed price)
  components/operations/ OpsPanels (financing demand, matches, high demand, permission matrix, lead routing)
  components/access/   RequireRole
  components/layout/   AppShell, NotificationBell
  pages/               public, buyer, seller, broker, admin, field
  scripts/             smoke-test.mjs (Playwright), check-data.ts (sample-data check)
.agents/skills/static-site-creation/   the static-site-creation skill (canonical repo-level copy, verbatim)
validate.sh / validate.ps1, .githooks/  the skill's gate, run on every commit (core.hooksPath=.githooks)
```

## Entities

Business rules are data on each entity: `transitions` (state machines with actors, guards, required inputs and
auto-set fields) and `rules` (`guard` / `set` / `compute`), each with the PRD reference it comes from.

| Entity | Label | Rows | Transitions | Rules | PRD |
|---|---|---|---|---|---|
| `account` | Account | 24 | 6 | 2 | user-onboarding-and-roles |
| `aiGuardrail` | AI guardrail | 3 | 2 | 1 | admin-ai-assist |
| `aiSuggestion` | AI suggestion | 3 | 4 | 2 | admin-ai-assist |
| `analyticsEvent` | Analytics event | 42 | 0 | 0 | buyer-search, buyer-pdp, buyer-map-view, buyer-trust-content, buyer-share-save, broker-marketing-assets, broker-deal-dashboard, seller-demand-visibility, buyer-monitoring-reports |
| `attributionClaim` | Attribution claim | 9 | 3 | 3 | broker-source-attribution |
| `attributionDispute` | Attribution dispute | 2 | 9 | 1 | broker-dispute-resolution |
| `auditLog` | Audit entry | 4 | 0 | 0 | admin-rbac-audit |
| `boundaryGeometry` | Boundary | 27 | 0 | 7 | admin-boundary-validation, buyer-map-view |
| `broker` | Broker | 6 | 13 | 2 | broker-onboarding, broker-lead-routing |
| `brokerShareEvent` | Share event | 5 | 3 | 1 | broker-marketing-assets |
| `buyerLead` | Buyer lead | 25 | 5 | 4 | buyer-request-hub, admin-crm-lead |
| `buyerRequirement` | Buyer requirement | 2 | 0 | 2 | admin-crm-lead |
| `commissionPayout` | Commission payout | 2 | 6 | 0 | broker-commission-payout, broker-deal-dashboard |
| `commissionRule` | Commission rule | 2 | 2 | 2 | broker-commission-payout |
| `complaint` | Complaint | 9 | 5 | 7 | admin-complaints |
| `completionItem` | Completion score item | 10 | 0 | 1 | seller-listing-submission, buyer-pdp |
| `deal` | Deal | 5 | 10 | 2 | broker-deal-dashboard |
| `demandSnapshot` | Demand snapshot | 22 | 0 | 3 | seller-demand-visibility |
| `documentAccessRequest` | Document access request | 8 | 4 | 1 | buyer-document-access, seller-document-control |
| `documentSharingRule` | Sharing rule | 7 | 0 | 1 | seller-document-control, buyer-document-access |
| `employee` | Employee | 13 | 6 | 3 | user-onboarding-and-roles, admin-rbac-audit |
| `fieldCheckTask` | Field check task | 2 | 3 | 0 | admin-boundary-validation |
| `fieldReport` | Field report | 4 | 2 | 2 | admin-remote-monitoring-ops, buyer-monitoring-reports |
| `financingNeed` | Financing need | 5 | 3 | 2 | buyer-financing-capture |
| `geography` | Geography | 30 | 0 | 1 | buyer-search |
| `interestLead` | Search interest | 2 | 0 | 1 | buyer-search |
| `knowledgeArticle` | Knowledge article | 3 | 2 | 0 | admin-complaints |
| `leadFollowUp` | Follow-up | 2 | 0 | 2 | admin-crm-lead |
| `listing` | Listing | 32 | 16 | 8 | seller-listing-submission, seller-listing-status, buyer-pdp, admin-verification-decision |
| `listingDocument` | Listing document | 65 | 2 | 3 | seller-document-control, buyer-document-access |
| `mediaAsset` | Media asset | 68 | 2 | 1 | admin-boundary-validation, buyer-pdp, admin-remote-monitoring-ops |
| `monitoringFieldTask` | Monitoring visit | 3 | 3 | 1 | admin-remote-monitoring-ops, buyer-monitoring-reports |
| `monitoringSubscription` | Monitoring subscription | 4 | 5 | 1 | admin-remote-monitoring-ops, buyer-monitoring-reports |
| `moreInfoRequest` | More-info request | 1 | 2 | 1 | seller-listing-status |
| `notification` | Notification | 9 | 0 | 1 | admin-verification-decision, broker-lead-routing, broker-deal-dashboard, buyer-document-access, admin-complaints |
| `notifySubscription` | Notify-me request | 1 | 0 | 0 | buyer-document-access |
| `paidServiceOrder` | Paid service order | 9 | 10 | 2 | admin-payments-refunds |
| `partner` | Partner | 3 | 4 | 1 | admin-partner-panel |
| `partnerIncident` | Partner incident | 2 | 2 | 0 | admin-partner-panel |
| `partnerReferral` | Partner referral | 2 | 6 | 1 | admin-partner-panel, buyer-financing-capture |
| `paymentTransaction` | Payment transaction | 4 | 3 | 0 | admin-payments-refunds |
| `permissionChangeRequest` | Permission change | 1 | 3 | 1 | admin-rbac-audit, user-onboarding-and-roles |
| `persona` | Persona | 14 | 0 | 0 | user-onboarding-and-roles |
| `refundCase` | Refund case | 2 | 6 | 0 | admin-payments-refunds |
| `roadmapItem` | Deferred capability | 3 | 3 | 0 | partner-marketplace, pricing-intelligence, satellite-drone-monitoring |
| `role` | Role | 15 | 0 | 0 | user-onboarding-and-roles |
| `routingSetting` | Routing settings | 1 | 0 | 1 | broker-lead-routing |
| `savedListing` | Saved listing | 11 | 0 | 1 | buyer-share-save |
| `seller` | Seller | 9 | 9 | 3 | seller-onboarding |
| `servicePackage` | Service package | 2 | 2 | 1 | admin-payments-refunds |
| `siteVisit` | Site visit | 9 | 7 | 2 | admin-site-visit |
| `siteVisitChangeRequest` | Visit change request | 1 | 1 | 1 | admin-site-visit, buyer-request-hub |
| `transactionMilestone` | Transaction milestone | 6 | 10 | 3 | buyer-booking-milestone |
| `trustContent` | Trust content | 19 | 6 | 3 | buyer-trust-content |
| `verificationDecision` | Verification decision | 4 | 0 | 1 | admin-verification-decision |
| `verificationNextAction` | Next action | 2 | 1 | 0 | admin-verification-decision |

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
| playwright | 1.63.0 | smoke tests (driver only; uses system Chrome) |
| tsx | 4.23.12 | runs the sample-data check (`npm run check:data`) |

## Environment

See `.env.example`. All keys are optional and empty until the business supplies real values
(`VITE_SUPPORT_PHONE`, `VITE_SUPPORT_EMAIL`, `VITE_WHATSAPP_NUMBER`, `VITE_PUBLIC_BASE_URL`, `VITE_API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID`).

## Open items (TODO(real))

- Phase 1 district / taluka list not yet shared (Search & Browse Q-001) — `data/geography.ts` holds demo states and districts matching the PRD languages (sign-up English, Hindi, Odia; share cards also Kannada, Telugu, Tamil). Replace with the real list.
- `property_type` and `land_size_unit` enum values are open in the PRD — working values in `data/listing.ts`.
- Package prices and commission percentages are not set in the PRDs — demo values in `data/servicePackage.ts`, `data/commissionRule.ts`.
- Final employee permission matrix is open (User Onboarding DEP-004) — `config/access.ts` is the working matrix.
- Sign-in: "Continue with Google" signs in directly as the demo seller (Ramesh Sahoo) and "Staff: sign in with company login" directly as the demo admin — no account list — until VITE_GOOGLE_CLIENT_ID and a token-verifying backend exist. Note PRD PD-009 specifies phone + OTP for customers and company SSO for staff; Google sign-in was added on request. Other roles: Menu → Demo persona.
- Imagery: home, sign-in and dashboard photos are from Unsplash (Unsplash License, free for commercial use; each one picked to match the text beside it and the rural Indian audience, credits and places in `src/config/imagery.ts`). The map base and listing photos are USDA NAIP aerial photographs (public domain) used as labelled stand-ins. TODO(real): replace with BhoomiPe’s own photography of Odisha land, owners and team, and each plot’s own photos.
- Map tiles: the plot map is schematic until a map provider is chosen; boundary display rules are already enforced.
- Hindi and Odia strings: copy is English-only; add `strings/hi.ts` and `strings/od.ts` with the same shape.
- Skill flag: the canonical `lib/validation.ts` phone validator strips a leading `91` even from a bare 10-digit number,
  so valid mobiles starting with 91 are rejected. Kept verbatim per the skill; fix belongs in the skills repo.
