# Requirements coverage

Every functional requirement (FR) in the BhoomiPe PRD set, and where it lives in this static site.

**Status key**

- **Done** — works in the site (data rules + screens), checked by the journey walks (`scripts/walk-journeys.mjs`) where a flow exists.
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
| FR-001 | Both Devices | Done | Responsive layout; every page is opened at each width. |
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

---

# Product decisions (PD) and business rules (BR)

Second pass: every PD and BR in the PRD set, checked against the site.

**Totals:** Deferred 18, Done 300, Partial 11, Stand-in 14 — 343 items.


## admin/admin-ai-assist — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | AI Assists Only on High-Risk Trust Outcomes | Done |  |
| PD-002 | Reject a Document Only After Human Confirmation | Done |  |
| PD-003 | One Verification Source Is Never Enough | Done |  |
| PD-004 | AI Output Is Labelled and Stored | Done |  |
| PD-005 | Retrain From Reviewer Corrections, With Care | Done |  |
| BR-001 | Humans Make Every High-Risk Decision | Done |  |
| BR-002 | AI Output Is Always Labelled as Assistance | Done |  |
| BR-003 | Suspect Documents Are Flagged for a Human | Done |  |
| BR-004 | No Decision Rests on a Single Signal | Done |  |
| BR-005 | AI Output Is Stored With the Human Decision | Done |  |
| BR-006 | Every Reviewer Correction Is Recorded | Done |  |
| BR-007 | No AI Feature Is Enabled Before Its Guardrails Are Approved | Done |  |

## admin/admin-boundary-validation — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Confidence Level Is the Sole Control for Buyer-Facing Boundary Display | Done |  |
| PD-002 | Boundary Overlap Detection Is Async — Does Not Block Review | Stand-in | Overlap check is backend (PostGIS); `overlapFlag` set on sample data. |
| PD-003 | Media Assets Are Reviewed Individually — Each Has Its Own Status | Done |  |
| PD-004 | Pin Only With "Boundary Pending" Unless a Verifier Has Approved Submitted or Better Geometry | Done |  |
| BR-001 | confidence_level Is Only Writeable via the Boundary Validation Workflow — Not Direct Listing Update | Done |  |
| BR-002 | display_approved = true Requires confidence_level ≥ SUBMITTED | Done |  |
| BR-003 | Rejected Media Asset Is Never Surfaced to the Buyer | Done |  |

## admin/admin-complaints — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Classify the Complaint to Route It | Done |  |
| PD-002 | Hold the Listing if There Is a Real Trust or Fraud Risk | Done |  |
| PD-003 | Refund Per Policy; Note Post-Access Non-Refundable Rules | Done |  |
| PD-004 | Tell the Complainant Before Closing | Done |  |
| PD-005 | Tickets Have an SLA Based on Priority and Severity | Done |  |
| PD-006 | A Knowledge Base and Policy Document Come First | Done |  |
| PD-007 | Learn From Every Case | Done |  |
| PD-008 | Any Signed-In User Can Report an Issue With a Listing | Done |  |
| BR-001 | Every Complaint Has a Type, an Owner and a Status | Done |  |
| BR-002 | Every Decision Has an Action and a Reason | Done |  |
| BR-003 | The Complainant Is Told Before Closing | Done |  |
| BR-004 | Tickets Are Handled Within an SLA, and Serious Cases Are Escalated | Done |  |
| BR-005 | Support Works From Approved Literature and Learns From Every Case | Done |  |
| BR-006 | Any Signed-In User Can Report an Issue With a Listing | Done |  |

## admin/admin-crm-lead — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Matching Is a Support Tool — Results Are Never Shown Directly to the Buyer | Done |  |
| PD-002 | Intent Level Is Set by Support Only — Not Inferred Automatically | Done |  |
| PD-003 | financing_needed Is a Captured Signal — No Financing Workflow Is Triggered | Done |  |
| BR-001 | BuyerRequirement Is a Sub-Entity of BuyerLead — One Record Per Lead | Done |  |
| BR-002 | financing_needed Field on BuyerRequirement Does Not Trigger Any Financing Workflow | Done |  |
| BR-003 | Matching Query Runs Only Against Approved Listings | Done |  |
| BR-004 | LeadFollowUp next_contact_at Must Be in the Future | Done |  |

## admin/admin-partner-panel — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Refer Only to a Reviewed Partner With Consent | Done |  |
| PD-002 | Share Only the Minimum Details Required | Done |  |
| PD-003 | Phase 1 Is a Closed Panel Only | Done |  |
| BR-001 | Referrals Go Only to Reviewed Partners on a Closed Panel | Done |  |
| BR-002 | No Referral Without the Customer's Consent | Done |  |
| BR-003 | Only the Minimum Necessary Details Are Shared | Done |  |
| BR-004 | Every Referral Is Recorded and Its Outcome Tracked | Done |  |

## admin/admin-payments-refunds — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Payment Starts Only When a Package Can Be Sold, or Pending Is Disclosed | Done |  |
| PD-002 | Deliver Only When All Gates Pass | Done |  |
| PD-003 | Refund When a Promised Service Cannot Be Delivered | Done |  |
| PD-004 | Legal Policy, Terms and Refund and Cancellation Policy Are Prerequisites | Stand-in | Policy texts are `TODO(real)` until Legal publishes them. |
| PD-005 | Paid Document Access Is Bundled | Done |  |
| PD-006 | Document Packages and Monitoring Are Paid in Phase 1 | Done |  |
| BR-001 | A Paid Service Is Delivered Only When Every Required Gate Passes | Done |  |
| BR-002 | The Buyer Always Knows What They Pay For and Where the Payment Stands | Done |  |
| BR-003 | Every Payment and Refund Leaves a Clear Money Trail | Done |  |
| BR-004 | Money Is Returned When a Promised Service Cannot Be Delivered | Done |  |

## admin/admin-rbac-audit — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Allow an Action Only if the Actor's Permission Covers It | Done |  |
| PD-002 | Log All Sensitive Actions; Block if Logging Fails | Partial | Every action is audited in the same write; a separate “logging failed” path needs a backend. |
| PD-003 | Only Authorised Admins Change Permissions, Always Logged | Done |  |
| PD-004 | Roles Are Those Defined in the User Onboarding & Roles PRD | Done |  |
| PD-005 | Major Operations Must Not Fail Because of Asynchronous Work | Done |  |
| BR-001 | An Action Is Allowed Only Within the Actor's Permissions | Done |  |
| BR-002 | Every Sensitive Action Is Logged | Done |  |
| BR-003 | Permission Changes Are Made Only by Authorised Admins and Are Reviewable | Done |  |
| BR-004 | Roles Come From the User Onboarding & Roles PRD | Done |  |

## admin/admin-remote-monitoring-ops — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Activate Monitoring Only if the Service Can Be Delivered | Done |  |
| PD-002 | Use an Approved Plan and Keep Frequency Simple in Phase 1 | Done |  |
| PD-003 | Require a Field Setup if Location or Boundary Is Unclear | Done |  |
| PD-004 | Alerts Get Human Review Before Reaching the Owner | Done |  |
| PD-005 | Report Media Is Kept 3 Years at Most | Partial | Each report carries `mediaRetainUntil` (report date + 3 years), shown to the owner; the deletion job needs storage. |
| PD-006 | A Human Checks Suspected Encroachment on Site Before It Is Confirmed | Done |  |
| BR-001 | Monitoring Is Activated Only Where It Can Be Delivered | Done |  |
| BR-002 | Every Plan Has a Responsible Owner and an Approved Schedule | Done |  |
| BR-003 | A Human Reviews Every Report and Alert Before It Reaches the Owner | Done |  |
| BR-004 | The Service Never Promises Protection | Done |  |

## admin/admin-site-visit — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | A Visit Is Scheduled Only When Date, Place and Coordinator Are Confirmed | Done |  |
| PD-002 | Use an Authorised, Reliable Coordinator | Done |  |
| PD-003 | Hold the Listing If the Property Differs From the Listing | Done |  |
| PD-004 | No Visit Is Auto-Confirmed | Done |  |
| PD-005 | A Visit Can Be Requested Only on a Live Listing, With One Chosen Date and Time | Done |  |
| BR-001 | A Visit Needs Ground Confirmation Before It Is Scheduled | Done |  |
| BR-002 | The Buyer Always Knows Where the Visit Stands | Done |  |
| BR-003 | Every Visit Ends With a Recorded Outcome | Done |  |
| BR-004 | A Mismatch Found at a Visit Is Acted On | Done |  |
| BR-005 | The Buyer Can Ask to Change or Cancel a Visit, and Support Follows Up | Done |  |

## admin/admin-support-portal — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | The Support Tools Work on Both Mobile and Desktop | Done |  |
| PD-002 | Every Support Task Is Review-First | Done |  |
| PD-003 | Prompt-Based Search Is in Phase 1 | Partial | Plain-words keyword search across records; no AI prompt parsing. |
| PD-004 | Prompt Search Is Read-Only and Limited by Role | Done |  |
| BR-001 | Support Staff Can Work on Mobile and on Desktop | Done |  |
| BR-002 | Support Work Is Review-First | Done |  |
| BR-003 | Staff Can Find Records With a Plain-Words Request | Done |  |
| BR-004 | Search Never Goes Beyond the Person's Role and Never Acts | Done |  |

## admin/admin-verification-decision — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Every Decision Requires a Minimum-Length Reason — API Enforced | Done |  |
| PD-002 | High-Risk Listings Require a Second Reviewer Before VERIFIED | Done |  |
| PD-003 | VerificationDecision Records Are Immutable — No Updates or Deletes | Done |  |
| PD-004 | Listing Goes to HOLD Immediately on Discovery of Post-Approval Risk — No Grace Period | Done |  |
| PD-005 | A MAJOR Boundary Mismatch Is a Hard Block on VERIFIED, With No Override | Done |  |
| BR-001 | Every Status Change Requires a VerificationDecision Record | Done |  |
| BR-002 | Reason Is Mandatory and Minimum 20 Characters | Done |  |
| BR-003 | High-Risk VERIFIED Decision Requires second_reviewer_id ≠ primary_reviewer_id | Done |  |
| BR-004 | PENDING_INFO Decision Triggers Structured Submitter Notification | Done |  |

## broker/broker-commission-payout — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | BhoomiPe Pays the Broker | Done |  |
| PD-002 | The Formula and Payout Model Are Configurable and Can Vary by Region | Done |  |
| PD-003 | Brokers Earn on Their Own Listings or Recognised Claims | Done |  |
| PD-004 | A Payout Needs a Valid Claim, a Verified Broker, Finance Approval and Vetted Terms | Done |  |
| PD-005 | Phase 1 Tracks Payouts; Finance Pays by Hand | Done |  |
| BR-001 | Admin Sets the Commission Rules, by State, Region or for All of India | Done |  |
| BR-002 | BhoomiPe Pays Only the Eligible Broker, and Only When the Checks Pass | Done |  |
| BR-003 | Every Payout Has a Money Trail | Done |  |
| BR-004 | A Broker Sees Where Their Own Commission Stands | Done |  |

## broker/broker-deal-dashboard — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Broker Dashboard Is Read-Only | Done |  |
| PD-002 | Commission Amount Is Not Displayed in Phase 1 | Done |  |
| PD-003 | Private Documents and Buyer PII Are Not Surfaced on the Broker Dashboard | Done |  |
| BR-001 | Broker Only Sees Their Own Attributed Deals | Done |  |
| BR-002 | All Admin Deal Status Changes Are Logged | Done |  |

## broker/broker-dispute-resolution — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | All Attribution Dispute Decisions Are Human-Only | Done |  |
| PD-002 | Deals May Proceed During a Dispute If the Dispute Does Not Affect Buyer Trust or Payment | Done |  |
| PD-003 | Brokers See Safe Status Only — Not Competing Claim Details | Done |  |
| PD-004 | Six Decision Reasons, Plus Other | Done |  |
| PD-005 | A Broker Can Appeal a Decision Twice Within 30 Days | Done |  |
| BR-001 | Every Dispute Decision Must Be Logged with Actor, Reason, and Evidence Reference | Done |  |
| BR-002 | A Resolved Dispute May Be Reopened Only by Leadership-Level Admin | Done |  |
| BR-003 | A Dispute Linked to a Claim Blocks Payout on That Claim | Done |  |

## broker/broker-lead-routing — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Service Area Is a Required District Plus Optional Pincodes | Done |  |
| PD-002 | All Buyer Leads in an Area Are Routed to Brokers Covering It | Done |  |
| PD-003 | When Several Brokers Cover an Area, Parameters Decide | Done |  |
| PD-004 | Only Verified Brokers Receive Leads | Done |  |
| PD-005 | A Broker Has 2 Working Hours to Respond | Done | 2 working hours (8 AM–9 PM) shown to broker and Broker Ops; status turns Missed. |
| PD-006 | A New Broker Starts With a Neutral Score, and One Broker Gets a Lead at a Time | Done |  |
| PD-007 | After a Missed Response the Lead Moves On, or Support Is Told | Partial | Missed leads move with one click (or support is told); an automatic timer needs a backend job. |
| BR-001 | A Broker's Service Area Is a District, Optionally Narrowed to Pincodes | Done |  |
| BR-002 | A Buyer Lead Goes to One Verified Broker Who Can Serve It | Done |  |
| BR-003 | The Choice Between Brokers Follows the Same Parameters for Everyone | Done |  |
| BR-004 | Every Routing Can Be Explained and Overridden | Done |  |

## broker/broker-marketing-assets — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Share Card Content Is Determined by a Server-Side Public-Field Allowlist | Stand-in | Allowlist applied in the app; server-side enforcement needs the API. |
| PD-002 | Attribution Reference Attached Only for Verified Brokers | Done |  |
| PD-003 | Best-Effort Attribution on Re-Share | Done |  |
| PD-004 | The Broker Picks a Contact; the System Tracks the Share by Contact | Done |  |
| PD-005 | Warn the Broker Before a Reshare and Let Them Choose | Done |  |
| PD-006 | A Share Is Unavailable Only When the Listing Itself Is Inactive | Done |  |
| PD-007 | A Broker Can Share Another Broker's or an Owner's Listing, and Their Attribution Is Attached | Done |  |
| PD-008 | The Contact's Name and Phone Number Are Stored, and the Broker's Sharing Is the Consent | Done |  |
| PD-009 | Share Cards Are Available in Six Languages | Done |  |
| PD-010 | A Broker Can Add a Personal Message to a Share | Done |  |
| BR-001 | Share Card Content Must Never Contain Private Owner, Buyer, or Document Data | Done |  |
| BR-002 | Every Broker Share Event Must Be Logged | Done |  |

## broker/broker-onboarding — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Brokers May Operate in Limited Mode Before KYC Approval | Done |  |
| PD-002 | KYC Approval Is an Exclusively Admin Action | Done |  |
| PD-004 | Aadhaar Authentication Is the Only KYC Method in Phase 1 | Stand-in | Aadhaar authentication needs a KYC provider. |
| PD-005 | A Possible Duplicate Broker Profile Is Held for Admin Review | Done |  |
| PD-003 | Duplicate Mobile Number Is a Hard Block | Done |  |
| PD-006 | After KYC, Only the Status and a Masked Aadhaar Reference Are Kept | Stand-in | Only a masked reference is stored in the demo data. |
| PD-007 | A Rejected Broker Can Reapply After 24 Hours, Up to Three Times | Done |  |
| BR-001 | KYC Approval Is Required for Payout Eligibility | Done |  |
| BR-002 | Every KYC State Change Must Be Logged | Done |  |

## broker/broker-source-attribution — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Claims Are Recorded Regardless of Payout Eligibility | Done |  |
| PD-002 | Attribution Decisions Are Always Human | Done |  |
| PD-003 | Duplicate Detection Is Advisory, Not Blocking (Except Identical Mobile + Listing) | Done |  |
| BR-001 | Every Attribution Claim Must Have an Immutable Timestamp | Done |  |
| BR-002 | Payout Eligibility Is Determined by Broker Verification Status at Claim Submission Time | Done |  |

## buyer/buyer-booking-milestone — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Booking Payment Is Always Blocked Unless UC-26 Approved Process Is Active | Done |  |
| PD-002 | Gate Checks Are Advisory in Phase 1 — Admin Can Override with Documented Reason | Done |  |
| PD-003 | Attribution Is Captured at Milestone Creation and Cannot Be Removed | Done |  |
| PD-004 | Buyer Sees a Simplified Milestone View — Not Internal Gate Detail | Done |  |
| PD-005 | The Owner's KYC Is Captured at Booking and Kept as a Deal Record | Partial | Owner KYC recorded per deal by Admin / Finance / Legal and hidden from buyer and broker; other staff roles can still see the masked reference. |
| PD-006 | Negotiation Stays Offline; the Agreed Price Is Recorded in the App | Done |  |
| PD-007 | Only Admin, Support, Finance and Legal See the Agreed Price | Partial | Hidden from public, brokers and other buyers; visible to all staff roles, not only Admin / Support / Finance / Legal. |
| BR-001 | Every Stage Transition Requires a MilestoneNote and a next_action | Done |  |
| BR-002 | Payment Gate Is Always Checked at BOOKING_INITIATED — Response Must Include payment_gate Status | Done |  |
| BR-003 | Gate Check Results Are Logged at Every BOOKING_INITIATED Transition | Done |  |
| BR-004 | Stale Milestone Detection Is Automated | Done |  |
| BR-005 | broker_attribution_id Is Immutable After Milestone Creation | Done |  |

## buyer/buyer-document-access — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Full Documents Are Never Public by Default | Done |  |
| PD-002 | Phase 1 Full-Document Access Needs Login and a Paid Bundle | Done |  |
| PD-003 | Documents Are Watermarked with Buyer Identity on Delivery | Partial | Viewer overlays the buyer’s name and reference; a watermarked file needs storage. |
| PD-004 | Page View Is Not a Lead — Only Explicit Actions Create CRM Records | Done |  |
| PD-006 | Shared Documents Are View Only — No Download or Share | Done |  |
| PD-005 | BhoomiPe Decides What Can Be Shared — Owners Do Not Approve or See Requests | Done |  |
| BR-001 | Document Availability Summary Is Derived from ListingDocument Metadata Only — No Document Content Is Served | Done |  |
| BR-002 | A Full-Document Access Request Requires Login and Mobile OTP Verification | Stand-in | Login required; OTP is the demo OTP. |
| BR-003 | Every DocumentAccessRequest Transition Is Logged | Done |  |
| BR-004 | Duplicate Document Request Guard | Done |  |
| BR-005 | Watermarked Delivery URL Is Time-Limited | Done |  |

## buyer/buyer-financing-capture — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Phase 1 Is Capture-Only — No Financing Fulfillment | Done |  |
| PD-002 | Document Checklist Captures Status Only — Not Documents | Done |  |
| PD-003 | Support Script Is the Sole Communication Channel for Financing Discussions | Done |  |
| BR-001 | No Eligibility Score, Lender API Call, or Financing Fee Is Permitted in Phase 1 | Done |  |
| BR-002 | FinancingNeedRecord Is Created by the UC-17 Pub/Sub Subscriber — Not Directly | Stand-in | Created in the same step as the hub request (no Pub/Sub). |
| BR-003 | Document Checklist Status Captures Readiness Signals — Not Documents | Done |  |

## buyer/buyer-map-view — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Only Admin-Approved Geometry Is Rendered as `EXACT` | Done |  |
| PD-002 | Boundary Confidence Is Always Visible — No Hiding of Uncertainty | Done |  |
| PD-003 | Map Load Failure Degrades Gracefully — Text Location Is Always Available | Done |  |
| BR-001 | `EXACT` Boundary Is Rendered Only When Approved for Display | Done |  |
| BR-002 | Every Boundary Confidence State Has a Defined Visual Treatment and Label | Done |  |
| BR-003 | Map Interactions Are Tracked | Done |  |

## buyer/buyer-monitoring-reports — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Only Admin-Approved FieldReports and Human-Reviewed Alerts Are Shown to the Owner | Done |  |
| PD-002 | The Internal Team Is Told First; the Owner Only After Confirmation | Done |  |
| PD-003 | Geo-Tagged Media Is Served via Signed URLs — Never Public | Stand-in | Signed media URLs need storage. |
| PD-004 | Scope Note Is Always Rendered — Cannot Be Dismissed or Hidden | Done |  |
| BR-001 | Only Approved Reports and Reviewed Alerts Are Surfaced to the Owner | Done |  |
| BR-002 | Scope Note Is a Required Response Field — Not Optional | Done |  |
| BR-003 | Owner Access Is Strictly Scoped to Their Own Listings | Done |  |
| BR-004 | Follow-Up Recheck Request Routes to UC-28 Field Ops — Not CRM | Done |  |

## buyer/buyer-pdp — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Price May Be Policy-Hidden | Done |  |
| PD-002 | Contextual CTA Display | Done |  |
| PD-003 | Page Views Are Not Leads | Done |  |
| PD-004 | Boundary Status Is Explicitly Labeled | Done |  |
| PD-005 | The Property Page Shows a Completeness Label | Done |  |
| PD-006 | The Property Page Has a Report Button | Done |  |
| BR-001 | Visibility Enforcement | Done |  |
| BR-002 | Contextual CTA Rules | Done |  |
| BR-003 | Same-View Guarantee for Support | Done |  |

## buyer/buyer-request-hub — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Request Hub Requires Mobile Number — Login Optional | Done |  |
| PD-002 | Duplicate Handling Is Merge-or-Update Within 24 Hours | Done |  |
| PD-003 | Every Routing Must Be Confirmed — No Silent Drop | Done |  |
| PD-004 | Consent Is Mandatory — No Submission Without It | Done |  |
| PD-005 | A Site Visit Request Carries the Buyer's Chosen Date and Time | Done |  |
| BR-001 | Every Request Hub Submission Creates or Updates a BuyerLead and a BuyerLeadRoutingEvent | Done |  |
| BR-002 | Consent Must Be True — API Rejects consent: false | Done |  |
| BR-003 | Every BuyerLead Has a Source Field | Done |  |

## buyer/buyer-search — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Guest Browse Is Permitted Up to a Defined Threshold | Done |  |
| PD-002 | Search Returns Only `VERIFIED` Listings — Server-Enforced | Stand-in | Enforced in the in-browser store; server enforcement needs the API. |
| PD-003 | No-Result and Out-of-Area Queries Trigger a Lead-Capture CTA | Done |  |
| BR-001 | Only `VERIFIED` Listings Are Returned in Any Search Result | Done |  |
| BR-002 | Every Search Query Must Be Logged with Filters and Result Count | Done |  |
| BR-003 | A Listing That Transitions Out of `VERIFIED` During an Active Browse Session Must Not Be Shown | Done |  |

## buyer/buyer-share-save — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Guest Share Is Permitted; Guest Save Is Session-Scoped | Done |  |
| PD-002 | Share Card Content Is Identical to Broker Share Card — Same Public-Field Allowlist | Done |  |
| PD-003 | Save and Share Are Interest Signals — Not CRM Leads | Done |  |
| BR-001 | Share Card Content Is Derived from the Same PUBLIC_FIELD_ALLOWLIST as UC-08 | Done |  |
| BR-002 | Duplicate SavedListing Is Not Created | Done |  |
| BR-003 | Save and Share Events Are Logged; No CRM Lead Is Created | Done |  |

## buyer/buyer-trust-content — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Neutral State for Missing Content | Done |  |
| PD-002 | Geography Fallback | Done |  |
| PD-003 | Review is Mandatory | Done |  |
| PD-004 | Direct Client to GCS Upload | Stand-in | Media link field; direct upload needs storage. |
| BR-001 | Content Visibility Gate | Done |  |
| BR-002 | Mandatory Labeling | Done |  |
| BR-003 | Mutual Exclusivity of Links | Done |  |
| BR-004 | Mandatory Re-review on Edits | Done |  |

## deferred/partner-marketplace — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | There Is No Marketplace in Phase 1 | Done | Nothing in Phase 1 offers it; shown on Coming later. |
| PD-002 | Open Only After the Closed Panel Is Proven | Deferred | Later phase per PRD. |
| PD-003 | Reviewed Partners Only | Deferred | Later phase per PRD. |
| BR-001 | There Is No Marketplace in Phase 1 | Done | Nothing in Phase 1 offers it; shown on Coming later. |
| BR-002 | Only Reviewed Partners Are Listed | Deferred | Later phase per PRD. |
| BR-003 | Partner Requests Route With Consent and Minimum Data | Deferred | Later phase per PRD. |
| BR-004 | Partner Quality Is Tracked and Acted On | Deferred | Later phase per PRD. |

## deferred/pricing-intelligence — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | No Auto-Pricing in Phase 1 | Done | Nothing in Phase 1 offers it; shown on Coming later. |
| PD-002 | Model Only When the Data Supports It | Deferred | Later phase per PRD. |
| PD-003 | Present Estimates as Non-Binding Guidance With a Range | Deferred | Later phase per PRD. |
| PD-004 | Estimates Are for Sellers and Support Only | Deferred | Later phase per PRD. |
| BR-001 | There Is No Automated Pricing in Phase 1 | Done | Nothing in Phase 1 offers it; shown on Coming later. |
| BR-002 | An Estimate Is Shown Only When the Data Supports It | Deferred | Later phase per PRD. |
| BR-003 | An Estimate Is Non-Binding Guidance for Sellers and Support | Deferred | Later phase per PRD. |
| BR-004 | People Keep Estimates Honest | Deferred | Later phase per PRD. |

## deferred/satellite-drone-monitoring — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Advanced Monitoring Is Not in Phase 1 | Done | Nothing in Phase 1 offers it; shown on Coming later. |
| PD-002 | Only High-Value Plots Qualify | Deferred | Later phase per PRD. |
| PD-003 | A Human Confirms a Change Before Alerting | Deferred | Later phase per PRD. |
| PD-004 | Small Plots May Not Justify Satellite Cost | Deferred | Later phase per PRD. |
| PD-005 | Human Review Under an SLA; Benign Changes Are Not Alarms | Deferred | Later phase per PRD. |
| BR-001 | There Is No Advanced Monitoring in Phase 1 | Done | Nothing in Phase 1 offers it; shown on Coming later. |
| BR-002 | Imagery Monitoring Is for High-Value Plots Only | Deferred | Later phase per PRD. |
| BR-003 | A Human Confirms Every Change Before It Reaches the Owner | Deferred | Later phase per PRD. |
| BR-004 | Confirmed Changes Reach the Owner and Are Escalated | Deferred | Later phase per PRD. |

## seller/seller-demand-visibility — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Buyer Identity Is Never Exposed to the Seller | Done |  |
| PD-002 | The Platform Nudges — It Never Auto-Changes the Seller's Price | Done |  |
| PD-003 | Only Qualified Actions Count as Interest — Visits and Shortlists Are Shown Separately | Done |  |
| PD-004 | The Demand View Shows How the Listing Compares With Similar Land Nearby | Done |  |
| PD-005 | How Demand Is Counted and Shown | Partial | Counts come from sample snapshots; the unique-visitor / bot-exclusion pipeline needs analytics. |
| BR-001 | Demand Data Is Aggregate-Only; No Individual Buyer Record Is Accessible to the Seller | Done |  |
| BR-002 | Demand Signals Are Computed From Verified Buyer Actions, Excluding Spam | Done |  |

## seller/seller-document-control — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Documents Are Private by Default | Done |  |
| PD-002 | Phase 1 Document Access Needs Login and a Paid Bundle | Done |  |
| PD-003 | Only BhoomiPe Decides Which Documents Are Shared | Done |  |
| PD-004 | Document Access Is Logged Permanently — Delivered Access Cannot Be Revoked | Done |  |
| PD-005 | The Owner's KYC Document Is Never Shown to Buyers | Done |  |
| PD-006 | Owners Do Not See Document Requests or Buyer Details | Done |  |
| BR-001 | No Full Document Is Delivered Unless BhoomiPe's Sharing Rule Allows It | Done |  |
| BR-002 | All Sharing Rule Changes and Access Events Are Permanently Audited | Done |  |

## seller/seller-listing-status — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Internal Review Notes Are Never Exposed to the Seller | Done |  |
| PD-002 | Sellers Can Edit Every Field After Submission — Edits Other Than Price Go to Review | Done |  |
| PD-003 | Status Changes Are Always Initiated by a Human Actor | Done |  |
| PD-004 | Price Changes Go Live at Once, Up to Three Times in 30 Days | Done |  |
| PD-005 | Sellers and Brokers Can Withdraw a Listing at Any Stage — The Record Is Kept | Done |  |
| PD-006 | Appeals Go to a Separate Appeal Queue | Done |  |
| PD-007 | After Three More-Info Requests, the Verification Lead Decides | Done |  |
| BR-001 | Seller Visibility Is Bounded by the Approved Status Taxonomy | Done |  |
| BR-002 | Seller Responses to More-Info Requests Must Be Linked to the Active Task | Done |  |

## seller/seller-listing-submission — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | No Listing Becomes Public Without Admin Review | Done |  |
| PD-002 | Minimum Data Threshold Determines Draft vs. Submitted | Done |  |
| PD-003 | Submitter Role and Source Are Immutable After Submission | Done |  |
| PD-004 | One Listing per Person per Land; Other People's Listings Are Flagged, Not Merged | Done |  |
| PD-005 | The Revenue Plot Number Is Needed Before a Listing Goes Live | Done |  |
| PD-006 | The ROR Is the Only Required Document; the EC and Others Are Optional and Promoted | Done |  |
| PD-007 | A Completion Score Shows How Complete a Listing Is | Done |  |
| PD-008 | The EC Is Uploaded in Phase 1; a Service Retrieves It Later | Done |  |
| BR-001 | Every Listing Must Have a Traceable Source and a Unique ID | Done |  |
| BR-002 | No Listing May Become Public Without Admin Approval | Done |  |

## seller/seller-onboarding — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | Profile First; Listings Can Start Right Away but Are Held Until KYC Is Approved | Done |  |
| PD-002 | Assisted Onboarding Requires Subsequent Owner Confirmation | Done |  |
| PD-003 | KYC Approval Is Always a Human Decision | Done |  |
| PD-004 | Aadhaar Authentication Is the Only KYC Method in Phase 1 | Stand-in | Aadhaar authentication needs a KYC provider. |
| PD-005 | After KYC, Only the Status and a Masked Aadhaar Reference Are Kept | Stand-in | Only a masked reference is stored in the demo data. |
| PD-006 | A Rejected Seller Can Reapply After 24 Hours, Up to Three Times | Done |  |
| PD-007 | Owners Who Cannot Do Aadhaar Authentication Themselves Are Not Onboarded in Phase 1 | Done |  |
| PD-008 | A KYC Review Waiting Over 24 Hours Is Escalated | Done |  |
| PD-009 | Only the Person Listing Does KYC; No Company Onboarding in Phase 1 | Done |  |
| BR-001 | Seller Identity Must Be Verified Before Sensitive Platform Access | Done |  |
| BR-002 | Assisted Onboarding Must Be Attributable | Done |  |

## user-onboarding-and-roles — decisions and rules

| ID | Decision / rule | Status | Note |
|---|---|---|---|
| PD-001 | One Account per Phone Number | Done |  |
| PD-002 | Intent Is Chosen at Sign-Up and Starts the Journey | Done |  |
| PD-003 | Employees Never Self-Register | Done |  |
| PD-004 | Signing Up Is Not the Same as Being Verified | Done |  |
| PD-005 | Browsing Stays Open — Account Is Needed Only for Privileged Actions | Done |  |
| PD-006 | Employee Access Can Be Switched Off Immediately | Done |  |
| PD-007 | One Account Can Hold Several Journeys | Done |  |
| PD-008 | Employees Can Also Be Customers | Done |  |
| PD-009 | Employees Sign In Through Company Login | Stand-in | Company SSO needs the identity provider. |
| PD-010 | A Person Can Change Their Phone Number Themselves | Done |  |
| PD-011 | Staff Cannot Act on Their Own Records | Done |  |
| PD-012 | Creating an Admin Needs a Second Admin's Approval | Done |  |
| PD-013 | Each Journey Is Verified on Its Own | Done |  |
| PD-014 | Field Agents Can Be Internal or External | Done |  |
| PD-015 | Assisted Sign-Up Is an Invitation, Not an Account | Done |  |
| PD-016 | A Lost or Reassigned Number Is Recovered Through Support | Partial | Support recovery tab and recover action; the 12-month re-verify prompt needs sign-in history. |
| PD-017 | A Staff Member's Customer Account Is Linked by a Verified Personal Phone | Done |  |
| PD-018 | Sign-Up Order Is Language, Phone, OTP, Then Name | Done |  |
| PD-019 | Admin Creation and Admin-Level Permissions Need a Second Admin | Done |  |
| PD-020 | Trust & Safety Suspends Accounts; Users Can Ask for Deletion | Done |  |
| PD-021 | Open Work of a Deactivated Employee Goes to Their Team Lead | Done |  |
| PD-022 | Selling Has Three Choices: Own Land, On Behalf of the Owner, or as a Broker | Done |  |
| PD-023 | Journeys Can Be Added Later From the Menu, and Are Not Removed | Done |  |
| PD-024 | Launch Languages Are English, Hindi and Odia | Done |  |
| PD-025 | Name Matches Aadhaar, Is Locked After KYC, and Terms Are Re-Accepted When They Change | Done |  |
| PD-026 | An OTP Lockout Applies to the Number and the Device Together | Partial | 5 wrong tries lock the code on this device for 15 minutes; number+device pairing needs the backend. |
| PD-027 | Rolling Back Sign-Up Keeps Existing Accounts | Done |  |
| PD-028 | One Device at a Time, 30 Days for Customers, 12 Hours for Staff | Partial | Sessions end after 30 days / 12 hours and on suspension or deactivation; one-device-at-a-time needs the backend. |
| PD-029 | The Verification Call Is Automated, in the Chosen Language, With Its Own Limit | Stand-in | “Call me instead” after one resend, 3 per hour; the call itself is simulated. |
| BR-001 | A Phone Number Is Verified Before an Account Exists | Done |  |
| BR-002 | Every Account Has Exactly One Identity — Roles Attach to It | Done |  |
| BR-003 | Employee Capabilities Come Only From Admin Assignment | Done |  |

## Project hub and prototype coverage (added with skill v2.0.0)

| Source | Items | Covered | How it is checked |
|---|---|---|---|
| Project hub → Screens | 192 | 192 routed | `src/data/screen.ts` maps each hub screen to its App route; `tests/contract/screens.test.ts`; `node scripts/open-pages.mjs` opens every page at every width |
| Project hub → Tables and fields (Phase 1) | 123 tables + User | 124 entities | `meta.table` on every entity; `tests/contract/hub-tables.test.ts`; missing hub columns were added to existing entities |
| Project hub → Tables (later phase) | 35 | not built | deferred PRDs (marketplace directory, pricing, imagery) — `/#/roadmap` |
| Onboarding prototype screens | ~150 nav items | all | each item is a hub screen route or a state of one (e.g. "OTP · wrong code / expired / SMS limit / locked / poor network" are states of `/signup/otp`; "Seller space · in review / name did not match / 3 tries used / suspended" are states of `/seller`) |

Stand-ins that still need a backend: SMS / voice OTP provider, Aadhaar authentication, payment gateway, Google OAuth and company SSO, document storage and watermark rendering, scheduled timers (lead hand-over, visit flags, invitation expiry), one-device sessions.
