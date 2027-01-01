## Business intake — BhoomiPe

- site:           Bhoomi_Pe
- business:       ../Product-Requirements-Document (with both prototypes in `prototype/`)
- apps:           web, mobile, desktop
- start:          update from last (0.2.0 to 0.3.0)
- goals:          buyers find verified land and ask for it; sellers and brokers list land and follow it; staff verify, route, collect and settle with a record of every decision
- personas:       guest, buyer, seller (owner, developer, representative), broker, land owner with monitoring, field agent, verifier, verification lead, support, finance, content admin, broker operations, legal and risk, leadership, admin, partner without an account
- modules:        home (1 pages), search (1 pages), map (1 pages), listings (3 pages), s (1 pages), reels (3 pages), roadmap (1 pages), buyer (15 pages), deals (1 pages), welcome (1 pages), signup (7 pages), login (1 pages), continue-as (1 pages), signed-out (2 pages), terms (1 pages), reverify (1 pages), invite (3 pages), dashboard (1 pages), account (6 pages), recover (2 pages), notifications (1 pages), sell (4 pages), seller (12 pages), broker (13 pages), field-agent (5 pages), field (5 pages), staff (7 pages), admin (153 pages), consent (1 pages), contact (1 pages), partner (1 pages)
- entities:       135, with every field and relation in contract.json; validators and rules live on src/data/<entity>.ts
- journeys:       51: first-sign-up, returning-person, lost-number-or-suspended, assisted-sign-up, field-agent-joining, seller-profile-and-id-check, list-land-and-review, live-listing-care, broker-joins-and-gets-verified, admin-adds-offline-broker, broker-claim-and-dispute, lead-to-area-broker, share-a-plot, deal-and-commission, support-finds-and-checks, guest-finds-land, check-the-boundary, save-and-share-with-family, ask-for-help-on-a-plot, support-qualifies-a-lead, publish-trust-content, guest-buys-document-pack, paying-for-a-service, document-request-review-and-return, deal-booking-to-registration, financing-need-capture, owner-monitoring, staff-review-monitoring, finance-refunds-and-packages, verifier-decides-listing, appeal-decided, boundary-and-media-review, ai-assisted-review, access-change, blocked-staff-asks, admin-investigates, buyer-site-visit, support-coordinates-visit, field-agent-visit-and-admin-hold, report-a-listing, handle-a-complaint, admin-refers-to-partner, customer-consent, partner-opens-details, owner-requests-monitoring, landowner-without-listing, staff-activate-plan, field-agent-visit, admin-review-report, encroachment-alert, owner-reads-and-rechecks
- rules:          94 rules and 193 status steps exist; the missing ones are in changes-0.3.0.md
- capabilities:   the purpose of each page in contract.md

## Changes

All in `changes-0.3.0.md`.

## Where the documents contradict each other

| Question | What we build without another answer |
|---|---|
| Is the owner's permission needed before a paid document is delivered? | No: BhoomiPe's sharing rule decides (Document Access PD-005) |
| Can a buyer download a document? | No: view only, with watermark (Document Access PD-006) |
| Can a seller submit land before the Aadhaar check? | Yes: it is saved and held, and goes live only after the check (Seller Onboarding PD-001) |
| Can a booking be paid in the app? | No: only document packs and monitoring are paid in Phase 1 (Paid Services PD-006) |
| Does a broker claim made before KYC ever earn commission? | No: it is fixed when the claim is made (Source Attribution BR-002) |

## Open questions in the documents

| # | Document | Question | What we build without an answer |
|---|---|---|---|
| 1 | seller-listing-submission Q-004 | Is accepting listing terms required before submitting, and what is the wording? | Keep the required checkbox with placeholder terms text. |
| 2 | seller-document-control Q-003 | Which document types may buyers be shown, and which are held back? | All except KYC are shareable view-only; keep current sample rules. |
| 3 | seller-demand-visibility Q-007 | How much interest makes a listing high-demand (seller prompt and internal list)? | 3 qualified enquiries or 2 site visit requests in 7 days, as the site does now. |
| 4 | broker-deal-dashboard PD-002 | The commission PRD records an amount per payout. Should the broker see the amount, or only a status? | Status only for brokers; Finance and Admin see amounts. |
| 5 | broker-commission-payout Q-001 | When two brokers both contributed to a deal, who is paid? | One claim per deal, picked by staff with a reason; no split. |
| 6 | broker-commission-payout PD-003 | Should a broker see a deal and payout for their own listing or a routed lead even with no claim? | Yes: create a deal for the listing's broker; routed leads alone earn nothing. |
| 7 | broker-commission-payout DEP-001 | What are the real commission rates, flat or percent, and when is it due? | Demo rules, both types, due after the full sale, marked as sample values. |
| 8 | broker-marketing-assets Q-007 | May brokers send a boundary image outside the app? | No: cards carry no boundary image or mention. |
| 9 | broker-marketing-assets Q-003 | Does sharing someone else's listing earn the sharer anything? | Record the reference only; no deal or payout effect. |
| 10 | broker-lead-routing Q-009 | Does a broker who missed the 2 hours keep any credit? | No credit; history is kept. |
| 11 | admin-support-portal Q-003 | Should staff search requests be kept? | Not kept. |
| 12 | buyer-trust-content Non-Goals | The trust-content document puts a public reels feed in Phase 2, but the site has one (from the project hub). Keep it? | Keep reels, published clips of live land only, with source and date. |
| 13 | buyer-trust-content Q-003 | Which content languages, and what order when none matches the viewer? | Allow the listing languages, show a label, viewer language first then English. |
| 14 | buyer-request-hub Q-003 | What makes a request outside the service area, and what is the buyer told? | Property district outside the launch list; flag support, route as usual, no buyer message. |
| 15 | buyer-request-hub Q-001 | What are the callback business hours? | Say "within 2 hours during business hours" without listing hours. |
| 16 | admin-crm-lead Q-003 | Should matching try other districts only when the preferred one is empty? | Only when empty; only districts recorded on the requirement. |
| 17 | buyer-pdp PD-001 | Should the range price option be built now, and who sets the range? | Build it: seller or broker enters minimum and maximum; admin can only hide. |
| 18 | buyer-booking-milestone TR-006 | With payment blocked, may support still record Agreement and Registration (paid offline by the parties)? | Yes: stages advance, payment route stays BLOCKED with the warning |
| 19 | admin-payments-refunds Q-001 | What does a document pack hold: one paper, or all shareable papers of one listing, and at what price and access period? | All shareable papers of one listing, sample price 999 INR, 30 days, marked as sample |
| 20 | buyer-monitoring-reports A-002 | How does a buyer who just bought land become its owner for monitoring? | Keep: owners of listings or subscriptions (Admin can set the subscription owner) |
| 21 | buyer-financing-capture A-001 | Should buyers fill budget and checklist themselves (US-001 allows it) or only support? | Keep the optional buyer form |
| 22 | buyer-monitoring-reports Q-004 | Show the owner a Delayed visit, and after how many days overdue? | Yes, one day past the due date, status only |
| 23 | admin-payments-refunds Q-005 | May the mobile app sell document packs through the same payment screen? | Same demo payment on web and mobile |
| 24 | admin-boundary-validation Q-003 | What makes a boundary mismatch Major, and who may mark or clear it? | The verifier chooses Minor or Major with a reason; any verifier, lead or admin may clear it with a reason. |
| 25 | admin-verification-decision Q-001 | Which listings are high risk: ticked by hand, or set automatically (dispute, incomplete documents, boundary problem)? | Ticked by hand on the review page. |
| 26 | admin-verification-decision Q-003 | Who owns each next action and when is it due? | Seller for more info, Legal/Risk for hold, Verification Lead for rejection; due in 5 working days; none for approvals. |
| 27 | admin-verification-decision Q-004 | Should a Major mismatch also block internal-only approval? | No, only Verified is blocked. |
| 28 | admin-ai-assist Q-005 | Should the site turn on the rule that a flagged document cannot be rejected until the reviewer answers the flag? | Yes, on the existing document Reject action. |
| 29 | admin-rbac-audit Q-009 | Which access changes need a second Admin beyond giving or removing the Admin role? | Only Admin role changes in the mock. |
| 30 | admin-rbac-audit Q-004 | Is there a final role-to-permission matrix, or do we keep the site's current one? | Keep the current matrix and enforce it. |
| 31 | admin-complaints Q-004 | The site now hides a listing the moment one fraud/wrong-owner report arrives. Keep that, or wait for an Admin to decide? | Wait: Critical ticket and Admin alert; Admin holds. |
| 32 | admin-site-visit Q-007 | While Admin has not decided on a mismatch found at a visit, does the listing stay visible? | Stays visible until Admin decides. |
| 33 | admin-partner-panel Q-005 | May Admin refer buyers to lenders in this phase? | Finance referrals built but switched off; legal and document help only. |
| 34 | admin-partner-panel Q-004 | How should partner details reach the partner: secure link with code, phone, or both? | Secure link page with code, manual phone hand-off allowed. |
| 35 | admin-partner-panel Q-006 | Can staff ever record consent for a customer? | No: only the signed-in customer, in the app. |
| 36 | admin-complaints Q-005 | Which report types need an urgent hold review? Does 'land dispute' count? | Fraud or misleading broker, and not the owner's land. |
| 37 | admin-remote-monitoring-ops Q-002 | Which monitoring plans (visit interval, length, price, scope text, minimum photos) should the site offer? | One sample approved plan: quarterly, 1 year, paid package, 1 photo minimum, editable by Admin. |
| 38 | admin-remote-monitoring-ops Q-003 | Which districts or talukas are served at launch? | A few sample districts marked served; the rest show not available. |
| 39 | admin-remote-monitoring-ops Q-006 | For land never listed, is a private internal listing created by Support acceptable? | Yes, Support creates a private non-public listing. |
| 40 | admin-remote-monitoring-ops Q-007 | Should a confirmed problem open a monitoring complaint at critical priority automatically? | Yes, add a Monitoring complaint type, critical. |
| 41 | satellite-drone-monitoring FR-001 | Should the Coming later page keep buttons to request and approve switching on deferred features? | No: read-only list. |

## Not in this version

The documents put these later:

- Company onboarding (Phase 2)
- Uploaded-ID KYC and automated background checks
- Seller trust ranking
- Bulk listing upload
- Blink-I
- Project grouping of plots
- EC retrieval service
- SMS status notifications and status timeline/history
- Document watermarking and AI document suggestions
- Predictive demand analytics and real-time demand
- Broker ranking, rating or performance scores shown as a feature; background or CIBIL checks
- Anonymous/direct broker-to-buyer messaging
- Automated commission calculation and payout; broker network graph
- Commission amount on the deal dashboard; broker performance analytics; real-time deal updates
- In-app buyer consent collection; structured broker dispute UI; automated or AI attribution
- Broker microsites, rich media library, WhatsApp Business API; server-side card images
- Lead routing parameters beyond response time, closure rate and rating
- Prompt search that runs actions; deciding which support tasks are phone vs desktop
- Uploaded-document KYC
- AI summaries for brokers
- Price alerts (PRICE_MONITOR) action: Phase 2
- AI search ranking, recommendations, AI lead scoring, AI summaries and chatbot requests
- National geography search, featured or sponsored listings, buyer price comparison analytics
- 3D or drone map views, ML boundary extraction, live GIS streaming, buyer-drawn boundaries, map comparison tools
- Public reels feed, automated content ingestion, video transcoding, AI local-language production
- Family collaboration workspace and advisor comments on shared listings
- SLA timers and auto-assignment to support agents, automated buyer-facing recommendations, financing workflow from CRM
- InterestLead hand-off to CRM; plantation land type; seller chat
- Automated booking payment, escrow, digital sale agreement, seller-facing milestone view
- Loan eligibility scoring, lender APIs, financing fees, automated partner handoff (UC-30)
- Automated image-comparison alerts and full monitoring dashboard
- AI document summaries for buyers; legal partner document workflow
- Multiple gateways, wallet or credits, automated refund engine
- Price monitor hub action (PRICE_MONITOR) moved to Phase 2
- AI review summary in the verification decision (Phase 2)
- Multi-stage verification queues and SLA timers (Phase 2)
- Automated satellite boundary matching and automated overlap resolution (Phase 2)
- AI retraining from corrections; Phase 1 only records them
- Advanced risk scoring, chatbot and bulk extraction pipelines
- Automated anomaly detection and AI flagging of unusual access
- Fine-grained attribute-based access; role-content editor
- Tiered SLA escalation and self-serve complaint portal
- SYSTEM_HOLD on report (off until Q-004)
- Customer chatbot; AI help only after Legal approves knowledge base
- Self-serve visit calendar, automated reminders, field app geo-proof, route optimisation
- Open partner marketplace (UC-31), automated partner matching, AI partner suggestion
- Finance partner referrals (off until Q-005)
- Partner directory, partner portal, customer partner requests, quality signals, opening gate (TR-003 to TR-018)
- Price estimate cards, CRM estimate panel, disputes, model/segment screens, data quality and accuracy views (TR-003 onward)
- Satellite/drone imagery, change review queue, enrollment, cost and coverage (TR-003 onward)
- Automated subscription billing, automated review and escalation, monitoring dashboard
- AI summaries of field reports; shared field work queue; proof of attendance; full offline mode
