# BhoomiPe — Phase 1 static site

A React + Tailwind static site built from the BhoomiPe Phase 1 Product Requirements Documents
(`Product-Requirements-Document` repo: user onboarding, 5 seller, 7 broker, 10 buyer, 12 admin and 3 deferred PRDs),
following the [`static-site-creation`](https://bitbucket.org/nsaxena/nishified-skills/src/main/static-site-creation/SKILL.md) skill
so it can be lifted into the white-label platform: every screen's data is an **entity mockup** (typed model + rows +
field validations + declarative business rules) in `src/data/`.

## Requirements coverage

`REQUIREMENTS_COVERAGE.md` lists all 230 FRs from the PRD set with their status (Done / Stand-in / Partial / Deferred) and where each one lives in the site. Regenerate it after changes and keep it honest.

## Sample data

550 sample rows across 56 record types, all in `src/data` (one file per record type): 32 listings (22 live) across Khordha, Cuttack and Puri, 24 accounts, 9 sellers, 6 brokers, 25 buyer leads, site visits, deals, payments, complaints, monitoring reports and more. `npm run check:data` checks every row against its record rules and that every reference points to a real record.

## Run

```bash
npm i
npm run dev          # local dev server
npm run build        # typecheck + production build into dist/
npm run lint         # eslint, zero warnings allowed
bash validate.sh     # static-site-creation gate (also runs on every commit via .githooks)
npm run test:smoke   # after build: renders every route per persona + 70 PRD flow checks (uses system Chrome; CHROME_PATH to override)
```

After cloning, enable the commit gate once: `git config core.hooksPath .githooks`.

The site uses hash routing (`/#/search`), so `dist/` works on any static host, including GitHub Pages.

### Demo personas

There is no backend yet. The header's **Viewing as** menu switches between demo personas (guest, buyer, seller,
broker and each Phase 1 employee role). The sign-up flow (`/#/signup`) creates real accounts in the in-browser store
(demo OTP: any 6 digits except `000000`). Data persists in browser storage under `app:*`; **Reset demo data** in the
menu restores the seed rows.

## Screens (all registered in `src/App.tsx`)

Added in the coverage pass: `/admin/verification/:id` (review summary), `/field/assisted-signup` (field agent / admin), `/join-field-team` (public request link).


| Path | Screen | Who |
|---|---|---|
| `/` | Home | everyone |
| `/search` | Search & browse verified land (list / map) | everyone |
| `/listings/:id` | Property detail: facts, map, documents summary, trust content, request hub, save/share, report | everyone |
| `/signup` | Language → phone → OTP → name → intent | everyone |
| `/account` | Account, journeys, phone change | account holders |
| `/roadmap` | Deferred (post-Phase 1) capabilities + activation | everyone |
| `/buyer/saved`, `/buyer/requests`, `/buyer/bookings`, `/buyer/financing`, `/buyer/monitoring` | Buyer journey | buyer, seller, broker |
| `/seller`, `/seller/listings`, `/seller/listings/new`, `/seller/listings/:id`, `/seller/listings/:id/edit`, `/seller/documents`, `/seller/demand` | Seller journey | seller |
| `/broker`, `/broker/claims`, `/broker/deals`, `/broker/payouts`, `/broker/share` | Broker journey | broker |
| `/admin`, `/admin/support`, `/admin/verification`, `/admin/kyc`, `/admin/boundary`, `/admin/documents`, `/admin/crm`, `/admin/site-visits`, `/admin/bookings`, `/admin/complaints`, `/admin/payments`, `/admin/monitoring`, `/admin/trust-content`, `/admin/brokers`, `/admin/partners`, `/admin/ai-assist`, `/admin/access` | Operations & administration | per `src/config/access.ts` |

## Layout

```
src/
  App.tsx              route map (the one place screens are registered)
  tokens.css           design truth — every color / radius / shadow / font / spacing var; dark = .dark overrides
  config/              brand.ts (re-brand here), access.ts (screen RBAC), statusTones.ts
  strings/en.ts        all user-facing copy
  data/                entity mockups — one file per entity (type + rows + spec + meta.transitions + meta.rules)
  store/               registry (all entities), store (CRUD + transitions + audit), session, workflows (cross-entity events)
  lib/                 persist.ts (storage seam), api.ts (API seam), dom.ts (DOM seam), validation.ts (canonical, verbatim),
                       rules.ts (declarative rules interpreter), entity.ts (entity contract), format.ts
  components/ui/       generic kit: Button, Card, PageHeader, StatCard, Badge, Table, Tabs, Modal, Field, Alert, Stepper…
  components/domain/   EntityScreen / EntityTable / EntityForm / RecordModal / TransitionActions, PlotMap, ListingCard
  pages/               public, buyer, seller, broker, admin
```

## Entities

Business rules are data on each entity: `transitions` (state machines with actors, guards, required inputs and
auto-set fields) and `rules` (`guard` / `set` / `compute`), each with the PRD reference it comes from.

| Entity | Source | Transitions | Rules |
|---|---|---|---|
| `account` | Account | 4 | 2 |
| `aiSuggestion` | AiSuggestion | 4 | 2 |
| `attributionClaim` | AttributionClaim | 3 | 3 |
| `attributionDispute` | AttributionDispute | 5 | 1 |
| `auditLog` | AuditLog | 4 | 0 |
| `boundaryGeometry` | BoundaryGeometry | 0 | 6 |
| `broker` | BrokerProfile | 13 | 2 |
| `brokerShareEvent` | BrokerShareEvent | 0 | 1 |
| `buyerLead` | BuyerLead | 3 | 3 |
| `buyerRequirement` | BuyerRequirement | 0 | 2 |
| `commissionPayout` | CommissionPayout | 6 | 0 |
| `commissionRule` | CommissionRule | 2 | 2 |
| `complaint` | Complaint | 5 | 3 |
| `deal` | Deal | 7 | 2 |
| `demandSnapshot` | DemandSnapshot | 0 | 1 |
| `documentAccessRequest` | DocumentAccessRequest | 4 | 1 |
| `employee` | Employee | 4 | 3 |
| `fieldReport` | FieldReport | 2 | 1 |
| `financingNeed` | FinancingNeedRecord | 3 | 2 |
| `geography` | Geography | 0 | 1 |
| `interestLead` | InterestLead | 0 | 1 |
| `leadFollowUp` | LeadFollowUp | 0 | 1 |
| `listing` | Listing | 15 | 7 |
| `listingDocument` | ListingDocument | 2 | 3 |
| `mediaAsset` | MediaAsset | 2 | 0 |
| `monitoringSubscription` | MonitoringSubscription | 5 | 1 |
| `moreInfoRequest` | MoreInfoRequest | 2 | 1 |
| `paidServiceOrder` | PaidServiceOrder | 9 | 1 |
| `partner` | Partner | 4 | 1 |
| `partnerReferral` | PartnerReferral | 6 | 1 |
| `permissionChangeRequest` | PermissionChangeRequest | 3 | 1 |
| `persona` | Persona | 0 | 0 |
| `refundCase` | RefundCase | 6 | 0 |
| `roadmapItem` | RoadmapItem | 3 | 0 |
| `role` | Role | 0 | 16 |
| `savedListing` | SavedListing | 0 | 1 |
| `seller` | Seller | 9 | 2 |
| `servicePackage` | ServicePackage | 2 | 1 |
| `siteVisit` | SiteVisit | 7 | 2 |
| `transactionMilestone` | TransactionMilestone | 7 | 2 |
| `trustContent` | TrustContent | 6 | 1 |
| `verificationDecision` | VerificationDecision | 0 | 1 |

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
(`VITE_SUPPORT_PHONE`, `VITE_SUPPORT_EMAIL`, `VITE_WHATSAPP_NUMBER`, `VITE_PUBLIC_BASE_URL`, `VITE_API_BASE_URL`).

## Open items (TODO(real))

- Phase 1 district / taluka list not yet shared (Search & Browse Q-001) — demo Odisha geography in `data/geography.ts`.
- `property_type` and `land_size_unit` enum values are open in the PRD — working values in `data/listing.ts`.
- Package prices and commission percentages are not set in the PRDs — demo values in `data/servicePackage.ts`, `data/commissionRule.ts`.
- Final employee permission matrix is open (User Onboarding DEP-004) — `config/access.ts` is the working matrix.
- Sign-in: "Continue with Google" opens a demo account chooser until VITE_GOOGLE_CLIENT_ID and a token-verifying backend exist. Note PRD PD-009 specifies phone + OTP for customers and company SSO for staff; Google sign-in was added on request.
- Imagery: hero, map base and listing photos are real USDA NAIP aerial photographs (public domain, US) used as labelled stand-ins — replace with licensed Odisha photography and each plot’s own photos.
- Map tiles: the plot map is schematic until a map provider is chosen; boundary display rules are already enforced.
- Hindi and Odia strings: copy is English-only; add `strings/hi.ts` and `strings/od.ts` with the same shape.
- Skill flag: the canonical `lib/validation.ts` phone validator strips a leading `91` even from a bare 10-digit number,
  so valid mobiles starting with 91 are rejected. Kept verbatim per the skill; fix belongs in the skills repo.
