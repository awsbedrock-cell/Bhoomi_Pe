# Requirements coverage

Every functional requirement (FR) in the BhoomiPe PRD set, and where it lives in this static site.

**Status key**

- **Done** — works in the site (data rules + screens), checked by `npm run test:smoke` where a flow exists.
- **Stand-in** — needs a real backend or provider (SMS, Aadhaar KYC, payment gateway, Pub/Sub, PostGIS, CDN, AI model). The site has the screens, states and records; the external call is simulated and marked `TODO(real)` where it applies.
- **Partial** — part of the FR is in the site; the note says what is missing.
- **Deferred** — the PRD itself puts this in a later phase.

**Totals:** Deferred 13, Done 194, Partial 7, Stand-in 16 — 230 FRs.


## admin/admin-ai-assist

Where: Operations → AI assist (`/admin/ai-assist`), Verification review

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Labelled Suggestions | Done |  |
| FR-002 | Fake or Incorrect Document Flagging | Stand-in | No real AI model in a static site: sample `aiSuggestion` rows show the flag, label and reviewer actions. |
| FR-003 | Multi-Source Checks | Done | `distinctSourceFamilies` column; guardrail `requiresMultiSource` / `minSignals`. |
| FR-004 | Uncertainty Handling | Done |  |
| FR-005 | AI Output Audit Record | Done |  |
| FR-006 | Human Decision Gate | Done |  |
| FR-007 | Reviewer Correction Capture | Done |  |
| FR-008 | Guardrail Gate and Suppression | Done | AI assist → Guardrails tab (draft → approve → disable). |

## admin/admin-boundary-validation

Where: Operations → Boundary (`/admin/boundary`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Boundary Confidence and Display Approval | Done |  |
| FR-002 | Async Boundary Overlap Detection | Stand-in | PostGIS overlap check is backend work; `overlapFlag` is set on sample data and editable by verifiers. |
| FR-003 | Media Asset Individual Review | Done |  |
| FR-004 | Field Check Task Trigger | Done | Boundary → Field checks tab; “Request a field check” on the verification review page. |
| FR-005 | Geometry-to-Map Handoff — display_treatment Derivation | Done |  |
| FR-006 | Unclear Document Map Does Not Raise Confidence | Done | `documentMapUnclear` guard keeps confidence at the lowest level. |
| FR-007 | Major Mismatch Blocks Verified Status | Done | `mismatchSeverity = MAJOR` blocks Verified (listing go-live guard). |

## admin/admin-complaints

Where: Operations → Complaints (`/admin/complaints`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Log a Complaint | Done |  |
| FR-002 | Assign and Track | Done |  |
| FR-003 | Linked-Record View | Done | Linked visit / order / claim fields on each ticket. |
| FR-004 | Decide and Record | Done |  |
| FR-005 | Communicate the Outcome | Done | Close is blocked until “communication complete”; complainant gets a notification. |
| FR-006 | Escalation | Done |  |
| FR-007 | SLA | Done | SLA due dates set by priority; `slaStatus` column. |
| FR-008 | Knowledge Base and Run Books | Done | Complaints → Knowledge base tab. |
| FR-009 | Report an Issue Intake | Done | “Report an issue” on the listing page creates a ticket. |

## admin/admin-crm-lead

Where: Operations → CRM (`/admin/crm`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Buyer Requirement Capture and Enrichment | Done |  |
| FR-002 | Intent Level Classification and Lead Status Management | Done |  |
| FR-003 | Listing Matching | Done | CRM → Matches tab (`matchListings`). |
| FR-004 | Follow-Up Note and Scheduling | Done |  |
| FR-005 | Follow-Up Overdue Detection | Done | `overdue` column on follow-ups. |
| FR-006 | Serious Buyer Routing to UC-24 or UC-19 | Done | Lead transitions “Route to site visit” / “Route to booking”. |
| FR-007 | Matching Across More Than One District | Done | `additionalDistricts` used when the preferred district has no match. |

## admin/admin-partner-panel

Where: Admin → Partners (`/admin/partners`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Closed Panel | Done |  |
| FR-002 | Consent | Done |  |
| FR-003 | Minimum Sharing | Done |  |
| FR-004 | Referral Record | Done |  |
| FR-005 | Status and Outcome | Done |  |
| FR-006 | Misuse and Over-Sharing | Done | Partners → Partner incidents tab. |

## admin/admin-payments-refunds

Where: Operations → Payments (`/admin/payments`), Buyer → Requests → Payments

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Fee and Terms | Done | Order shows fee, what is included (snapshot) and terms; Pay needs terms accepted. |
| FR-002 | Payment Results | Stand-in | No payment gateway: “Pay” simulates a successful gateway result and creates a transaction. |
| FR-003 | Transaction Record | Done | Payments → Gateway transactions tab. |
| FR-004 | Delivery Gates | Done |  |
| FR-005 | Duplicate Payments | Partial | A second Pay on the same order is blocked by its state; a gateway-side duplicate is shown from sample data (txn-003) for refund. |
| FR-006 | Refund Tracking | Done |  |
| FR-007 | Disputes | Done |  |

## admin/admin-rbac-audit

Where: Admin → Access (`/admin/access`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Roles and Permissions | Done | Access → Roles / Permission matrix (generated from the rules the site enforces). |
| FR-002 | Permission Check on Every Action | Done |  |
| FR-003 | Audit Log | Done |  |
| FR-004 | Permission Changes | Done |  |
| FR-005 | Log and Permission Review | Done |  |
| FR-006 | Blocked Actions | Done | Blocked actions are written to the audit log as BLOCKED. |

## admin/admin-remote-monitoring-ops

Where: Operations → Remote monitoring (`/admin/monitoring`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Monitoring Request | Done |  |
| FR-002 | Service-Area Check | Done |  |
| FR-003 | Scope, Plan and Payment | Partial | Plan and order are linked; payment is simulated (no gateway). |
| FR-004 | Field Assignment and Schedule | Done | Remote monitoring → Field visits tab. |
| FR-005 | Field Reports | Done |  |
| FR-006 | Review and Escalation | Done |  |
| FR-007 | Monitoring Status | Done |  |
| FR-008 | No Protection Promise | Done | Scope text on the owner page states it is not a guarantee or protection. |

## admin/admin-site-visit

Where: Operations → Site visits (`/admin/site-visits`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Visit Request | Done |  |
| FR-002 | Listing Readiness Check | Done |  |
| FR-003 | Scheduling With a Coordinator | Done |  |
| FR-004 | Visit Status Tracking | Done |  |
| FR-005 | Outcome Capture | Done |  |
| FR-006 | Mismatch and Complaint Flags | Done | Outcome flags create a complaint / notify verification. |
| FR-007 | Buyer Visit Status and Change Requests | Done | Buyer → Requests → Site visits “Change or cancel” form; ops see Change requests tab. |

## admin/admin-support-portal

Where: Operations → Support workbench (`/admin/support`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Both Devices | Done | Responsive layout; mobile screenshots in the smoke test. |
| FR-002 | Review-First | Done |  |
| FR-003 | Prompt-Based Search | Partial | Plain-words keyword search across records; no AI prompt parsing in a static site. |
| FR-004 | Search Limits | Done | Search only covers record types the signed-in role may open. |

## admin/admin-verification-decision

Where: Operations → Verification (`/admin/verification`, `/admin/verification/:id`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Verification Decision Submission | Done |  |
| FR-002 | Immutable Decision Audit Log | Done |  |
| FR-003 | Submitter Notification on PENDING_INFO | Done | Seller gets a notification and a more-info request. |
| FR-004 | Review Summary Aggregation | Done | `/admin/verification/:id` review summary. |
| FR-005 | Next Action Created on Non-Approval Decisions | Done | Next actions created on hold / reject / more-info; Next actions tab. |
| FR-006 | Major Boundary Mismatch Blocks VERIFIED | Done | Go-live guard; shown as a blocker on the review page. |

## broker/broker-commission-payout

Where: Broker → Payouts (`/broker/payouts`), Operations → Brokers

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Commission Settings | Done |  |
| FR-002 | Eligibility Checks | Done |  |
| FR-003 | Payout Record | Done |  |
| FR-004 | Finance Approval | Done |  |
| FR-005 | Broker View | Done |  |

## broker/broker-deal-dashboard

Where: Broker → Deals (`/broker/deals`), Operations → Brokers

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Broker Deal Dashboard List | Done |  |
| FR-002 | Commission Status Display | Done |  |
| FR-003 | Admin Deal Status Update | Done |  |
| FR-004 | Deal Reassignment | Done | Deal “Reassign” transition (staff only). |
| FR-005 | Dashboard Engagement Tracking | Done | `deal_dashboard_opened` event. |

## broker/broker-dispute-resolution

Where: Operations → Brokers → Disputes (`/admin/brokers`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Dispute Case Creation | Done |  |
| FR-002 | Admin Dispute Case Investigation View | Done |  |
| FR-003 | Admin Decision Recording (Approve / Reject / Pending) | Done |  |
| FR-004 | Escalation to Leadership Queue | Done | Escalate notifies Leadership. |
| FR-005 | Dispute Reopen (Appeal) | Done |  |
| FR-006 | Dispute Payout Eligibility Gate | Done | Payout review blocked while a dispute is open. |

## broker/broker-lead-routing

Where: Hub → `submitHubRequest` routing; Operations → Brokers / CRM

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Service Area | Done |  |
| FR-002 | Routing | Done |  |
| FR-003 | Choosing Between Brokers | Done |  |
| FR-004 | Routing Record and Override | Done |  |
| FR-005 | Notifications | Partial | In-app notifications to broker and support; SMS / WhatsApp sending needs a backend. |

## broker/broker-marketing-assets

Where: Broker → Share cards (`/broker/share`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Share Card Generation from Public-Field Allowlist | Done |  |
| FR-002 | Attribution Reference in Share Link | Done |  |
| FR-003 | WhatsApp Deep Link and Copy-Link Generation | Done |  |
| FR-004 | Inactive Listing Handling on Share Link Open | Done |  |
| FR-006 | Contact Selector and Reshare Warning | Done | Contact name / mobile and a reshare warning. |
| FR-007 | Unavailable Listing Message When Sharing | Done |  |
| FR-008 | Boundary Screenshot in a Property Pack | Partial | Card says whether an approved boundary is included; no image screenshot is generated. |
| FR-005 | Share Event and Click Tracking | Done |  |

## broker/broker-onboarding

Where: Broker → Home (`/broker`), Operations → KYC (`/admin/kyc`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Broker Registration | Done |  |
| FR-002 | Mobile OTP Verification | Stand-in | Demo OTP (any 6 digits except all zeros); no SMS provider. |
| FR-003 | KYC by Aadhaar Authentication | Stand-in | Aadhaar authentication needs a KYC provider; status flow and masked reference only. |
| FR-004 | Admin KYC Decision (Approve / Reject / Request More Info) | Done |  |
| FR-005 | Admin-Created Broker Profile | Done | KYC → Brokers → “Add broker”. |
| FR-006 | Duplicate Broker Detection and Hold | Done | Same mobile, or same name in the same district, puts the profile on duplicate hold. |

## broker/broker-source-attribution

Where: Broker → Claims (`/broker/claims`), Operations → Brokers

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Attribution Claim Submission | Done |  |
| FR-002 | Duplicate Detection | Done | `submitClaim` duplicate check opens an auto dispute. |
| FR-003 | Buyer Lead Forwarding to Support Queue | Done | Buyer-lead claims create a CRM lead (source BROKER_CLAIM). |
| FR-004 | Broker Claim Status View | Done |  |
| FR-005 | Admin Claim Review and Status Decision | Done |  |

## buyer/buyer-booking-milestone

Where: Buyer → Bookings (`/buyer/bookings`), Operations → Bookings

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | TransactionMilestone Creation via Pub/Sub Subscriber | Stand-in | Created in the same step when a lead is routed to booking (no Pub/Sub in a static site). |
| FR-002 | Stage Transition — Support-Driven with Mandatory Note | Done |  |
| FR-003 | Gate Check at BOOKING_INITIATED | Done |  |
| FR-004 | Payment Gate Enforcement | Done |  |
| FR-005 | Buyer-Facing Milestone View | Done |  |
| FR-006 | Blocker Attach and Resolution | Done | `blockers` field; buyer sees “Waiting on …”. |
| FR-007 | Stale Milestone Detection | Done | `staleLabel` column. |
| FR-008 | Payment Dispute From an Uncontrolled Payment | Done | “Record payment made outside BhoomiPe” → complaint + Legal notification. |

## buyer/buyer-document-access

Where: Listing page document panel, Buyer → Requests, Operations → Documents

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Document Availability Summary API | Done |  |
| FR-002 | Full-Document Access Request Creation | Done |  |
| FR-003 | Admin Document Request Queue and Decision | Done |  |
| FR-004 | Watermarked Document Delivery | Stand-in | Delivery state and 30-day expiry are tracked; no real watermarked file is generated. |
| FR-005 | Notify-Me for Under-Review Documents | Done | Notify-me on under-review documents; Documents → Notify-me tab. |
| FR-006 | Document Request Expiry | Done | Access expires 30 days after approval. |

## buyer/buyer-financing-capture

Where: Buyer → Financing, Operations → Bookings → Financing / Financing demand

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | FinancingNeedRecord Creation via Pub/Sub Subscriber | Stand-in | Created in the same step as the hub request (no Pub/Sub). |
| FR-002 | Phase 1 Hard Block — No Financing Fulfilment | Done |  |
| FR-003 | Support Update — Financing Details and Handoff Flag | Done |  |
| FR-004 | Financing Demand Report | Done | Bookings → Financing demand tab. |

## buyer/buyer-map-view

Where: Search map mode and listing page map (`PlotMap`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Map Data API — Boundary and Centroid | Stand-in | Map data comes from the in-browser store; sample aerial image (USDA NAIP) as the base. |
| FR-002 | Confidence Label Always Accompanies Boundary Rendering | Done |  |
| FR-003 | Context Layers — Roads and Landmarks | Partial | Landmark and road type shown as text with the pin; no vector road layer without a map provider. |
| FR-004 | Search Map Mode — Viewport-Based Listing Pins | Partial | Map mode shows pins for all filtered results; viewport-based loading needs a real map SDK. |
| FR-005 | Map Load Failure Text Fallback | Done |  |
| FR-006 | Boundary Overlap Detection (Admin Flag) | Done |  |
| FR-007 | Map Interaction Event Tracking | Done | `map_pin_clicked`, `map_boundary_viewed` events. |

## buyer/buyer-monitoring-reports

Where: Buyer → Land monitoring (`/buyer/monitoring`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Monitoring Overview — Approved Reports and Reviewed Alerts | Done |  |
| FR-002 | Follow-Up Recheck Request | Done | “Ask for a recheck visit” (one open recheck at a time). |
| FR-003 | Owner Engagement Tracking | Done | `monitoring_overview_opened` event. |
| FR-004 | Overdue Report Shown as Delayed | Done | Upcoming visits show On time / Delayed. |

## buyer/buyer-pdp

Where: Listing page (`/listings/:id`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Public PDP Endpoint | Stand-in | Public fields read from the in-browser store instead of an API. |
| FR-002 | PDP Event Tracking | Done |  |
| FR-003 | Media Gallery Delivery | Done |  |
| FR-004 | Document Availability Summary Integration | Done |  |
| FR-005 | Trust Content Embedding | Done |  |
| FR-006 | Page Load Error State and Logging | Done | Not-found / unavailable state; `pdp_load_failed` event. |

## buyer/buyer-request-hub

Where: Listing page request hub, Operations → CRM

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Buyer Lead Creation and Duplicate Handling | Done |  |
| FR-002 | Pub/Sub Routing and Failure Detection | Stand-in | Routing runs synchronously; failed routing sets ROUTING_FAILED and alerts support. |
| FR-003 | Admin Lead Creation for Offline Channels | Done |  |
| FR-004 | Confirmation Messaging (Action-Type Specific) | Done |  |
| FR-005 | Spam / Repeat Request Detection | Done | Duplicates within 24 h merged; more than 5 an hour flagged as spam. |
| FR-006 | Buyer Outside the Service Area | Done | Out-of-area flag and interest lead. |

## buyer/buyer-search

Where: Search (`/search`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Location Search with Autocomplete | Done |  |
| FR-002 | Search Filters | Done |  |
| FR-003 | List and Map View Toggle | Done |  |
| FR-004 | No-Result and Out-of-Area Lead Capture | Done |  |
| FR-005 | Search Event Tracking | Done |  |
| FR-006 | Listing Status Recheck on Card Tap (Mid-Browse Unavailability) | Done |  |
| FR-007 | Guest Browse — No Auth Required for Search | Done |  |

## buyer/buyer-share-save

Where: Listing page Save / Share, Buyer → Saved

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Save and Unsave Listing | Done |  |
| FR-002 | Saved Listings Feed | Done |  |
| FR-003 | Buyer Share Card Generation and Tracking | Done |  |
| FR-004 | Save Failure Handling | Done | Save failure shows a retry message and logs `save_failed`. |

## buyer/buyer-trust-content

Where: Listing page “Know the area”, Operations → Trust content

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Content State Management | Done |  |
| FR-002 | Public Fetch with Visibility Rules | Done |  |
| FR-003 | Content Linking (Geography Fallback) | Done | Listing → district (`geographyId`) fallback on the listing page. |
| FR-004 | Media Delivery via CDN | Stand-in | Media URL field; no CDN in a static demo. |
| FR-005 | Playback Tracking | Done |  |
| FR-006 | Content Upload API | Stand-in | Staff create content records with a media URL; file upload needs storage. |
| FR-007 | Reassign Content Linkage | Done |  |
| FR-008 | Content Language Label and Fallback | Done |  |
| FR-009 | Remove Fake or Duplicate Media and Flag the Source | Done |  |

## deferred/partner-marketplace

Where: Coming later (`/roadmap`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Phase 1 Guard | Done | Shown as “Coming later”; nothing in Phase 1 can switch it on. |
| FR-002 | Reviewed Directory (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-003 | Consent and Minimum Data (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-004 | Quality (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-005 | Complaints (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |

## deferred/pricing-intelligence

Where: Coming later (`/roadmap`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Phase 1 Guard | Done | Shown as “Coming later”; nothing in Phase 1 can switch it on. |
| FR-002 | Estimate Only With Sufficient Data (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-003 | Non-Binding Labelling (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-004 | Estimate Far From the Asking Price (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-005 | Admin Review of Model Output (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-006 | Accuracy Tracking (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |

## deferred/satellite-drone-monitoring

Where: Coming later (`/roadmap`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Phase 1 Guard | Done | Shown as “Coming later”; nothing in Phase 1 can switch it on. |
| FR-002 | Imagery Acquisition and Comparison (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-003 | Change Flagging and Human Review (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-004 | Owner View and Escalation (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |
| FR-005 | Cost and Coverage Tracking (Later) | Deferred | Later phase per PRD — listed on Coming later; not built. |

## seller/seller-demand-visibility

Where: Seller → Demand (`/seller/demand`), Operations → Overview

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Aggregate Demand Metrics View | Done |  |
| FR-002 | Low-Demand Nudge | Done | Low-demand nudge with Dismiss. |
| FR-003 | Internal High-Demand Listing Signal | Done | Overview → High-demand listings (internal only). |
| FR-004 | Seller Engagement Tracking | Done | `seller_demand_opened` event. |
| FR-005 | High-Demand Site Visit Readiness Prompt | Done | Readiness prompt on the demand page. |

## seller/seller-document-control

Where: Seller → Documents, Operations → Documents → Sharing rules

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Platform-Defined Document Sharing Rules | Done |  |
| FR-002 | Owners Do Not See Document Requests | Done |  |
| FR-003 | BhoomiPe Decides Buyer Document Requests | Done |  |
| FR-004 | Admin Manages Sharing Rules | Done | Documents → Sharing rules tab. |
| FR-005 | Sharing Rule & Access Audit Log | Done |  |

## seller/seller-listing-status

Where: Seller → My listings / listing detail (`/seller/listings/:id`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Seller Listing Dashboard | Done |  |
| FR-002 | Listing Completeness Indicator | Done | “Still needed for verification” on the listing page. |
| FR-003 | More-Info Request Display | Done |  |
| FR-004 | Seller Response to More-Info Request | Done |  |
| FR-005 | Edits After Submission | Done | Price edits stay live (max 3 in 30 days); other edits go back to review. |
| FR-006 | Safe Reason Display for Hold and Rejection | Done |  |

## seller/seller-listing-submission

Where: Seller → New listing (`/seller/listings/new`)

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Submitter Role Selection | Done | Owner / Broker / Developer / Representative / Field ops. |
| FR-002 | Core Land Detail Capture | Done |  |
| FR-003 | Map Pin & Geo-Tagged Media Upload | Done | Click-to-drop map pin; photo upload (reviewed before buyers see it). |
| FR-004 | Document Availability Declaration | Done |  |
| FR-005 | Listing ID Generation & Status Transition | Done |  |
| FR-006 | Admin Review Queue Routing | Done |  |
| FR-007 | Duplicate Detection | Done | Same plot references flag a duplicate; shown on the review page. |
| FR-008 | Listing Terms Acceptance | Done | Terms checkbox required to submit. |

## seller/seller-onboarding

Where: Seller → Home (`/seller`), Operations → KYC

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Seller Profile Creation | Done |  |
| FR-002 | Mobile OTP Verification | Stand-in | Demo OTP; no SMS provider. |
| FR-003 | KYC by Aadhaar Authentication & Status Tracking | Stand-in | Aadhaar authentication needs a KYC provider; status tracking only. |
| FR-004 | Permission Gating by KYC Status | Done | Drafts and submission allowed before KYC; going live needs KYC approved. |

## user-onboarding-and-roles

Where: Sign up / Sign in / Account

| FR | Requirement | Status | Note |
|---|---|---|---|
| FR-001 | Sign-Up and Sign-In with Phone Number and OTP | Stand-in | Demo phone OTP and a demo Google chooser; no SMS / OAuth backend (`VITE_GOOGLE_CLIENT_ID` is the seam). |
| FR-002 | Choose Intent After Sign-Up | Done |  |
| FR-003 | Start the Matching Journey | Done |  |
| FR-004 | Keep Guest Progress | Done | Guest saves move to the account on sign-in. |
| FR-005 | Employee Management | Done | Access → Employees (second-admin rule). |
| FR-006 | Assisted Sign-Up | Done | Field team → Assisted sign-up (`/field/assisted-signup`), invitation until OTP. |
| FR-007 | Change Phone Number | Done |  |
| FR-008 | External Field Agent Sign-Up Link | Done | Public `/join-field-team` (footer link); admin approves in Access → Employees. |
| FR-009 | Account Recovery Through Support | Done | Support workbench → Account recovery tab (`recover` transition). |
| FR-010 | Add Another Journey | Done |  |
