# What changes in version 0.3.0

163 places where the site differs from the documents (104 small, 58 medium, 1 large). Found by reading the code; the site was not run. Each quote behind a row was checked against its document. A few rows describe the same problem from two documents.

## For the whole site

| # | Now | Change |
|---|---|---|
| S1 | Web pages are written by hand, one by one | Every page is a data file drawn from shared components, as the skill asks; words, rows and rules that work stay |
| S2 | 20 of 250 phone screens are made for the phone; 163 use one general screen and 67 are general record screens or forms | Every phone screen gets its own phone design |
| S3 | English only | English, Hindi and Odia. The prototype has 314 texts in all three; the other texts need a translation your team should check |
| S4 | Skill 2.0.0, no approved plan, no version record | Skill 2.5.0, this plan, and a version record for web, mobile and desktop |

## Sign-up and sellers

| # | Document | Now | Change | Size |
|---|---|---|---|---|
| A1 | seller-onboarding FR-003 | No screen links to /seller/id-check; the seller page offers a "Complete Aadhaar authentication" button that submits KYC with no Aadhaar number or code. Reapply after rejection also skips it. | Send seller-address and seller space (including reapply) to /seller/id-check and remove the direct action for sellers. | small |
| A2 | seller-listing-submission EC-003 | Answering yes to dispute blocks the form; no draft with a flag, no admin notice. | Let disputed land save as a flagged draft, notify admin, block go-live. | medium |
| A3 | user-onboarding-and-roles FR-006 | Field assisted sign-up creates an account and seller/broker profile at once. | Make field assisted sign-up send the same invitation as /invite/new. | medium |
| A4 | seller-onboarding PD-001 | Documents can be added by any seller with a listing, whatever the KYC status. | Gate the documents page on KYC approval and say what unlocks it. | small |
| A5 | seller-onboarding FR-003 | KYC approve, more-info and reject create no notification. | Add a seller notification effect to each KYC transition. | small |
| A6 | user-onboarding-and-roles PD-025 | Sign-in never routes to updated terms (only a banner) or to the 12-month number check; /reverify is unreachable. | After OTP, route to /terms/updated and /reverify when due. | small |
| A7 | user-onboarding-and-roles US-015 | Delete blocks only VERIFIED seller listings; brokers and open deals pass. A stricter requestDeletion exists but is unused. | Apply the requestDeletion checks in deleteAccount. | small |
| A8 | user-onboarding-and-roles PD-025 | No name-versus-Aadhaar check or mismatch state, and KYC approval never locks the name (only seed data is locked). | Add a mismatch outcome routed to Trust & Safety and set nameLocked on approval. | medium |
| A9 | seller-listing-submission PD-005 | The form marks the plot number required and lists it as missing; owner name and phone are asked but never saved. | Make plot number optional until go-live and save or drop the owner fields. | small |
| A10 | seller-listing-submission FR-002 | Only one asking price; no minimum/maximum in the form or edit. | Add exact/range choice to new and edit forms and price display. | medium |
| A11 | seller-listing-submission FR-002 | Types are agricultural, residential, commercial, farmhouse; industrial and mixed-use are missing. | Add the two types. | small |
| A12 | seller-listing-submission FR-003 | Photos stop at 3 and there is no video upload. | Raise to 10 photos and add up to 3 videos. | medium |
| A13 | seller-listing-status PD-002 | The edit overwrites the values and sets SUBMITTED; a refused edit cannot restore the last approved values or return live. | Keep approved values until the edit is decided; restore them on refusal. | medium |
| A14 | seller-demand-visibility PD-003 | Demand shows four cards: qualified enquiries and site visit requests are separate. | Merge the last two into one Interest count. | small |
| A15 | seller-demand-visibility FR-002 | Dismiss is permanent, the trigger is under 40 visits in 7 days (not under 2 interest in 14 days), text ignores photos, and there is no button to the editing section. | Use the documented trigger and types, 7-day dismissal, and a CTA. | medium |
| A16 | seller-demand-visibility PD-004 | Compares within district only, from 2 peers, on 7-day numbers, with no district-wide note. | Block then district, minimum 5, 30 days, label the scope. | medium |
| A17 | seller-listing-status FR-001 | Seller labels differ: Draft, one label for submitted/in review/internally approved, Action needed, Withdrawn fallback. | Use the documented label map. | small |
| A18 | seller-listing-status FR-001 | My lands shows no location or last update (created date instead) and has no status filter. | Add location, last update and a status filter. | small |
| A19 | seller-listing-status FR-006 | Rejected listing shows a reason category but no next-steps text or support link. | Add next steps with a support link. | small |
| A20 | seller-document-control FR-002 | The documents page message does not say the KYC document is never shown or that nothing is public. | Extend the subtitle to the three required statements. | small |
| A21 | user-onboarding-and-roles FR-001 | The login page offers Google sign-in to customers. | Remove Google sign-in for customers. | small |
| A22 | user-onboarding-and-roles FR-008 | ID proof is free text, and an approved agent gets only an employee record, so phone+OTP sign-in never makes them a field agent. | Add an ID upload and give the approved number a field agent sign-in. | medium |
| A23 | user-onboarding-and-roles PD-028 | The signed-in-on-another-phone page exists but nothing leads to it. | Simulate a second-device sign-in that signs the first out. | small |
| A24 | user-onboarding-and-roles FR-006 | Invitations last 7 days. | Change validity to 10 minutes. | small |
| A25 | seller-listing-submission PD-004 | The duplicate page shows only a general link to all listings, not the existing listing. | Show and link the existing listing. | small |

## Brokers and support desk

| # | Document | Now | Change | Size |
|---|---|---|---|---|
| B1 | broker-onboarding PD-001 | Go-live checks test only the seller KYC, ROR and boundary. A broker listing can go live while the broker is unverified. | Add a go-live guard: if the listing has a broker, that broker must be KYC_APPROVED. | small |
| B2 | broker-onboarding PD-005 | A held, suspended or rejected broker can still record claims and share plots; no broker page checks status. | One broker-status gate on claim, share and lead pages; held brokers see only status plus a question/reply thread. | medium |
| B3 | broker-onboarding FR-006 | No assignee, due date, extension with reason, overdue flag, escalation, support question or merge action; decisions need no reason. Only same name+district triggers a hold. | Add assignee, dueAt, extension reason, overdue badge, merge action and required decision reason. | medium |
| B4 | broker-onboarding US-002 | The broker action is "Upload KYC documents"; there is no Aadhaar step, consent or failure/retry for brokers. | Replace with an Aadhaar authentication step (success, failed, retry) like the seller check. | medium |
| B5 | broker-onboarding US-003 | Approve, reject and more-info send the broker no notice; no reason category or "what is needed" text exists. | Add reason category and needed-info text, show them on Broker space, notify on each decision. | small |
| B6 | broker-dispute-resolution PD-004 | The broker dispute row prints the internal decision reason (for example Fraud suspected or Buyer denied referral). | Remove the reason from the broker view; show only Recognised / Dispute Pending / Not Recognised. | small |
| B7 | broker-source-attribution FR-004 | Broker sees raw statuses (Submitted, Duplicate review, Disputed) with no plain explanation; VALID has no eligibility note; staff decisions send no notice. | Map to Under Review / Duplicate Check in Progress / Recognised / Dispute Pending / Not Recognised, add a line per status, notify. | small |
| B8 | broker-source-attribution FR-001 | Claim form has no consent checkbox, and there is no 10-claims-a-day limit (Q-002). | Add required consent checkbox and a daily limit with an Admin setting. | small |
| B9 | broker-source-attribution FR-003 | Every buyer-lead claim, duplicates and unverified brokers included, creates a ROUTED lead assigned to the claiming broker. | Skip duplicates; forward to support unassigned (verified-only routing applies). | small |
| B10 | broker-lead-routing PD-001 | Routing matches only the first district; extra districts are ignored. Seeds store "[]" so the area editor preselects a junk value and can save it as the district. | Match any of operatingDistricts and seed it as a plain district list. | small |
| B11 | broker-deal-dashboard §17 | Nothing creates a deal when a claim is marked valid, and nothing creates a payout record; new claims never reach Deals or Commission. | Mark valid creates a LEAD deal; booking creates a NOT_YET_ELIGIBLE payout. | medium |
| B12 | broker-deal-dashboard US-001 | Deal detail hides the blocker (staff-only), has no last-updated field and shows claim and admin ids; no district filter; commission shows on disputed deals. | Give brokers a fixed safe view: location+type, stage, status and commission labels, blocker, last update, filters. | medium |
| B13 | broker-deal-dashboard PD-002 | Broker commission page shows amountInr and internal check flags; labels are raw enum words. | Show a safe status per deal only, unless the owner wants amounts (see question). | small |
| B14 | broker-commission-payout PD-002 | Commission rule has only percent and cap: no flat amount, no due point, and payouts never apply a rule to compute the amount. | Add type (flat/percent), due point; prefill payout amount from the most specific rule. | medium |
| B15 | broker-commission-payout PD-004 | Approve checks only amount and approver. Claim validity is a stored tick, and the dispute check runs only at review start and ignores appealed disputes. | On approve, re-check live claim status, broker status, open or appealed dispute and vetted rule. | small |
| B16 | broker-marketing-assets US-004 | Sharing saves no payload snapshot, so "what a share card held" is empty for new shares. | Save the allowlisted card fields and text into payloadSnapshot. | small |
| B17 | broker-marketing-assets PD-010 | Approving a held message does not let the broker send it: sharing it again is held again. Desk tile counts status HELD, so it always shows 0. | Add Send on approved shares (or accept approved text); count HELD_FOR_REVIEW. | small |
| B18 | broker-marketing-assets PD-010 | The shared-link page shows no broker message and no report button, so a recipient cannot report one. | Show the sent message with a Report action on the shared page. | small |
| B19 | broker-marketing-assets PD-005 | The warning shows no date or opened state and does not ask; the share buttons send at once. | Show date and opened, with Reshare / Cancel confirmation. | small |
| B20 | broker-marketing-assets FR-008 | Share cards already say a boundary image is included, which is still an open Legal/Product question. | Remove the boundary line from cards until Q-007 is answered. | small |
| B21 | admin-support-portal FR-003 | Find anything is a plain substring match across all fields; no understood filters, nothing to adjust, no unclear-request handling. | Parse type, status, district and date into visible removable filter chips; ask to narrow when unclear. | medium |
| B22 | broker-deal-dashboard FR-003 | Stage moves need no reason and Broker Ops cannot make them (Admin/Support only); reassigning tells only the new broker. | Require a reason, allow BROKER_OPS, notify the old broker on reassign. | small |
| B23 | broker-onboarding FR-005 | Add broker takes no admin note and records no source admin or OTP invitation. | Require a note, record the admin, send the assisted invite. | small |

## Finding land, requests and leads

| # | Document | Now | Change | Size |
|---|---|---|---|---|
| C1 | buyer-trust-content BR-002 | Property page and reels show title, type, language only; never the date or source. | Show date and source on each item (page and reels); put sensible seed values in sourceDescription (current ones are unrelated complaint text). | small |
| C2 | buyer-trust-content BR-002 | createdDate and sourceDescription are locked, so the create/edit form never offers them, and approve has no guard. | Unlock both fields, make them required and guard approve. | small |
| C3 | buyer-request-hub US-005 | Only checks the slot is in the future: same-day and any far date are accepted, though an admin visitWindowDays setting exists. | Enforce tomorrow..visitWindowDays in the workflow and set min/max on the input. | small |
| C4 | buyer-search US-002 | Any budget filter drops hidden-price listings. | Keep listings with no visible price in budget results, shown as Price on Request. | small |
| C5 | buyer-request-hub FR-003 | Add a lead by hand and Find lead save the lead as ROUTING_FAILED; no broker routing or queue action runs. | Send both through the hub routing workflow with source ADMIN_MANUAL or WHATSAPP_OFFLINE. | medium |
| C6 | buyer-request-hub US-004 | Add a lead by hand lists no adminNote field, yet a rule requires it for source ADMIN_MANUAL, so that choice cannot be saved. | Add adminNote to the fields of both manual-entry forms. | small |
| C7 | buyer-request-hub PD-001 | Guest callback and financing submit with no number confirmation and no confirmed/unconfirmed mark. | Add a skippable mock OTP step for guests and a mobileConfirmed flag used by owner demand counts. | medium |
| C8 | buyer-pdp PD-002 | All five actions show on every listing, even with no requestable document (the picker is then empty). | Hide or disable Request documents when requestableDocs is empty and say why. | small |
| C9 | buyer-share-save US-002 | Copied link omits shared_by; no buyerShareEvent is ever created and the property page ignores shared_by, so buyer share opens are never recorded. | Create a buyerShareEvent on share, copy the same marked link, record a click when opened. | small |
| C10 | buyer-pdp PD-001 | Seller can only show or hide one exact price; priceMin/priceMax exist but are locked and never displayed. | Add the exact/range/hidden choice in the listing form and use it in priceDisplay and budget filter. | medium |
| C11 | buyer-map-view FR-002 | Full plot map shows only a general legend, no label for this plot and no approximate warning; and no screen links to /listings/:id/map. | Add the plot label and tooltip text there and an Open plot map link on the property page. | small |
| C12 | buyer-map-view PD-003 | Text location has place, landmark and road but no nearest town or distance; the plot map page has no text at all. | Add nearestTownName and distance to listing seed and show them on both. | small |
| C13 | admin-crm-lead FR-002 | No BLOCKED status or block reason; only Mark as spam, which Route again can undo. | Add Block lead transition with reason (min 5 chars); blocked leads cannot be routed. | small |
| C14 | admin-crm-lead US-003 | Intent is a free edit: no reason on lowering and no record of who changed it or when. | Make intent change an action that stores reason (when lower), user and time. | medium |
| C15 | admin-crm-lead US-002 | Match tab is read-only and uncapped: no way to mark a plot relevant there (only by editing matchedListingIds); no too-few-requirements message. | Cap at 10, add Save match per row (with who and when), refuse an empty requirement. | medium |
| C16 | admin-crm-lead FR-005 | Overdue is computed only on follow-up rows; a lead never followed up is never flagged in the lead queue. | Add a derived follow-up overdue column and filter on the lead list. | small |
| C17 | admin-crm-lead BR-001 | Any number of requirements can be created for one lead. | Refuse a second requirement for the same lead; open the existing one from the lead. | small |
| C18 | buyer-share-save US-005 | An inactive save shows a generic box with no plot name, list is not newest first, and a guest is never prompted to sign in to keep saves. | Show title with No longer available, sort by savedAt, add the guest sign-in prompt. | small |
| C19 | buyer-search US-001 | Same message for outside-area and no inventory; with an empty place box (filters only) the number cannot be saved because locationQuery is required. | Separate out-of-area wording and default the searched text when only filters are used. | small |
| C20 | buyer-search FR-002 | Negative or reversed budgets are accepted silently and return nothing, then ask for a phone number. | Validate and show the error instead of searching. | small |
| C21 | buyer-request-hub FR-004 | Callback confirmation promises one working day. | Use the documented wording in both places. | small |
| C22 | buyer-request-hub PD-004 | Consent text omits acceptance of Terms and Privacy Policy. | Use the documented consent sentence with links. | small |
| C23 | buyer-trust-content US-001 | Play only records an event; nothing opens or changes on screen. | Open a mock player with title, language, source and date. | small |
| C24 | buyer-request-hub Scope | No standalone contact page for a general enquiry without a listing. | Add a contact page using the same form (listing optional). | medium |

## Documents, deals, payments and owner monitoring

| # | Document | Now | Change | Size |
|---|---|---|---|---|
| D1 | buyer-booking-milestone PD-004 | My deals shows the buyer the blocker list, all four gate results, the internal stage code and the internal next-action owner | Remove gates, blockers and badge; show stage label, guidance and next contact | small |
| D2 | buyer-booking-milestone US-006 | Deal status and record-price pages load any deal by id with no party check, so others can see or record the agreed price (MyPayment and DocRequestStatus also lack an own-record check) | Show not-found unless the viewer is the buyer (deal/payment/request) or the listing owner or broker (price) | small |
| D3 | buyer-monitoring-reports BR-003 | Field report page checks only approval, so any signed-in buyer can open another owner's report | Require the subscription owner to be the signed-in person | small |
| D4 | buyer-monitoring-reports US-002 | The owner view never shows alerts; the admin alert page has no confirm or dismiss action or edit, and no notification | Add confirm/dismiss actions with notification, and a confirmed-alert block with the fixed copy on the owner page | medium |
| D5 | buyer-monitoring-reports PD-002 | Approved reports show their raw status flags to the owner, including ENCROACHMENT_SUSPECTED | Hide the suspicion flag from owner views unless a linked alert is confirmed | small |
| D6 | admin-payments-refunds TR-011 | Approving a document does not move its order (buyer stays waiting until staff act again on the order), and the viewer ignores refund review or refunded orders | Approve moves order to delivered; viewer refuses unless paid or waived and not in refund | medium |
| D7 | buyer-document-access EC-008 | Status stays APPROVED after the expiry date, so the status page says Ready and a new request is refused as already requested | Treat past-expiry approvals as EXPIRED in the duplicate guard and status page, with a buy-again button | small |
| D8 | admin-payments-refunds TR-012 | Waiving an order leaves the document request waiting for payment for ever | Give waive the same request-update effect as pay | small |
| D9 | admin-payments-refunds FR-001 | Neither the bundle page nor the payment page shows inclusions or terms text; payment page shows only amount and a raw listing id | Show package inclusions, fee and terms on both pages | small |
| D10 | buyer-booking-milestone TR-003 | Agreement requires paymentGate PASS, but it is locked BLOCKED and nothing sets it, so Agreement, Registered and Closed are unreachable for any deal | Drop the payment-gate guard from stage progression and keep BLOCKED as a warning (owner to confirm, see Q) | small |
| D11 | buyer-booking-milestone PD-002 | Failed document or dispute checks hard-block booking; there is no override with reason (override records have no screen); visit result is not computed | Show results as warnings with an Admin override and reason that is logged | medium |
| D12 | admin-payments-refunds TR-014 | Refund cases are free-standing: opening or completing one does not change the order, and the amount is not capped at what was paid | Link case actions to order status; refuse amounts above paid | medium |
| D13 | admin-payments-refunds PD-006 | Requesting monitoring creates no order, so the owner never sees a fee or pays | Create a monitoring order with the plan price and link to My payment | medium |
| D14 | admin-payments-refunds FR-002 | Pay always succeeds; the buyer has no failed or pending state, retry or Check status | Demo choice of success, failure or pending with retry and status check | medium |
| D15 | buyer-monitoring-reports US-001 | The monitoring list has no link to the field report page, and that page shows only a photo count | Link each report and show its photos | small |
| D16 | buyer-monitoring-reports US-004 | Recheck is one click with no note; the button stays enabled and reports carry no in-progress label | Add note form (500 chars), disabled in-progress button and label | small |
| D17 | buyer-monitoring-reports Q-003 | Approving a report sends the owner nothing | Add a notification effect to approve | small |
| D18 | buyer-booking-milestone FR-003 | Deal pages never tell the buyer this | Add the notice when the visit check is WARN | small |
| D19 | buyer-booking-milestone US-002 | Deal status prints the free-text internal next action and owner instead of per-stage guidance, and nothing when no contact date | Fixed guidance per stage plus the fallback contact line | small |
| D20 | buyer-booking-milestone PD-003 | A new booking milestone is always created with an empty broker attribution | Copy the matching broker claim or routed broker when the milestone is created | small |
| D21 | buyer-document-access US-001 | Label ignores the sharing rule: a title deed (not shareable) can show Available and be offered, then is refused | Derive Restricted from the sharing rule as well | small |
| D22 | buyer-document-access US-002 | The bundle page always requests the first document of the listing; the buyer cannot choose, and it can be a restricted one | Let the buyer pick among requestable documents and show each open request status | small |
| D23 | buyer-financing-capture FR-004 | Demand report sums budgets and has no own-money figure or totals per answer | Show median budget and median own money | small |
| D24 | buyer-financing-capture PD-002 | Checklist is a tick list of "have" only, with no Property papers category | Three answers per category and add property papers | small |
| D25 | buyer-booking-milestone US-002 | Dashboard buyer cards and notifications link to /buyer/bookings and /buyer/requests, which have no route | Point links to /buyer/deals and /buyer/activity | small |

## Verification, boundary, AI and staff access

| # | Document | Now | Change | Size |
|---|---|---|---|---|
| E1 | admin-verification-decision PD-002 | A reviewer can pick themselves as second reviewer: the listing rule only needs a value, and the differs-from-admin guard sits on VerificationDecision, whose errors are dropped when the effect creates it. | Add a second-reviewer-differs-from-actor guard on the verify transition | small |
| E2 | admin-boundary-validation FR-001 | An existing boundary cannot be changed: the list opens a detail route that has no Edit, and boundaryGeometry has no transitions. Confidence, approval and mismatch severity are read-only. | Allow edit (or review actions) on /admin/boundary/:id | small |
| E3 | admin-verification-decision BR-001 | make_public (Internal approved to Verified) and clear_hold change status with no reason and no decision record; make_public has no second-reviewer input, so a high-risk internal listing can never go public. | Give both transitions a reason, a decision effect, and second reviewer on make_public | small |
| E4 | admin-verification-decision FR-003 | Request more info takes one category only: no list of required items, no reason input (the decision record gets an empty or stale reason), seller notice names nothing. | Add reason (min 20) and required-items list inputs; show the list to the seller | medium |
| E5 | admin-verification-decision A-001 | No screen can set High risk: the queue opens the review page, which has no edit control, so the second-reviewer rule only applies to seeded rows. | Add a Mark high risk control on the review page | small |
| E6 | admin-rbac-audit TR-012 | Approve & apply only sets the request to APPLIED; the employee role does not change. The approver is picked from a list (not the actor) and may be the subject. | Effect that updates employee.role; approver = signed-in admin, not requester or subject; non-admin changes apply at once | medium |
| E7 | admin-rbac-audit TR-012 | Ask for an access change (/admin/access/requests/new) can never be submitted: requestedBy is required but is neither a field nor a fixed value. | Pass requestedBy (signed-in employee) and fromRole as fixed values | small |
| E8 | admin-ai-assist FR-008 | The drafter can approve their own guardrail: new drafts store draftedBy empty and the approver is chosen from a list. An approved guardrail can also be edited in place without re-approval. | Record the actor as drafter and approver; edits create a new draft | small |
| E9 | admin-ai-assist TR-017 | Suppressions and incidents cannot be created (required locked createdBy/status/createdAt are never filled), a suppression hides nothing, and suppressed or discarded output still lists on review screens. | Fill the fields, apply suppression to suggestions, hide hidden states, add incident review/close and lift | medium |
| E10 | admin-ai-assist TR-005 | A document with an unanswered AI flag can be rejected; Reject has no check of suggestions. | Refuse Reject until this reviewer confirmed or dismissed the open flag | small |
| E11 | admin-verification-decision FR-004 | Review page omits overlap flag, mismatch reason, AI content and link to it, and past decisions show no reason. | Show overlap and mismatch on the boundary block, decision reasons, and link to /admin/verification/:id/ai | small |
| E12 | admin-verification-decision PD-004 | Hold is offered only from Under review and Verified, not from Submitted, Pending info, Internal approved or Paused, though the document accepts HOLD from any status. | Widen the from-states of hold | small |
| E13 | admin-verification-decision FR-005 | Next actions are created with an owner role but no due date and no link to the decision. | Set dueAt and decisionId in the next-action effect and show them | small |
| E14 | admin-verification-decision FR-002 | Decision records store an empty checklist and no snapshot of document, boundary and risk state at decision time. | Fill the snapshot from current records when deciding | medium |
| E15 | admin-rbac-audit EC-001 | The no-permission screen names no permission, offers no request and logs nothing; the request page is Admin only. | Show needed role, a request form for staff, and write a BLOCKED audit entry | medium |
| E16 | admin-rbac-audit TR-016 | There is a detail route only: no list, no way to open one, status locked with no Contain or Resolve actions. | Add incidents list, create form and Open/Contained/Resolved actions requiring actions taken | medium |
| E17 | admin-rbac-audit TR-013 | No screen for temporary access, individual allow/deny or revoke with reason; the change form only swaps roles and has no end date. | Add temporary access with end date and Revoke to employee access | medium |
| E18 | admin-rbac-audit TR-013 | The last active Admin (including oneself) can be deactivated or moved off the Admin role. | Guard: refuse when no other active Admin remains | small |
| E19 | admin-rbac-audit TR-016 | No access review view for privilege creep (admin count, unused or temporary access). | Add an Access review tab | medium |
| E20 | admin-rbac-audit TR-015 | Audit export asks no reason (a fixed text is stored); no per-record timeline. | Require a 20+ character reason before export; add a record-history link | small |
| E21 | admin-ai-assist TR-015 | Dismiss moves the suggestion to Discarded and Correct/Confirm overwrite one field; no per-reviewer response row is kept, so corrections cannot be counted. | Keep the state; add an aiSuggestionAction row per response | small |
| E22 | admin-boundary-validation US-002 | The field check page records only outcome and note: no boundary or photos; Field checked can be set with no geo-tagged photo (EC-003). | Add boundary and photo submission to the field check and require a geo-tag for Field checked | medium |
| E23 | admin-boundary-validation US-003 | No warning naming the overlapping listing; only an Overlap tick box and a raw id list. | Show the warning with links on the boundary review and listing review | small |

## Complaints, partners and site visits

| # | Document | Now | Change | Size |
|---|---|---|---|---|
| F1 | admin-partner-panel TR-006 | Admin has a 'Customer consented' button that sets consentGiven, so a hand-off can be made with no customer consent at all. | Remove ADMIN from consent_granted; only the referral's customer may consent, and hand_off needs a GRANTED consent record. | small |
| F2 | admin-partner-panel TR-004 | request_consent creates no notification and nothing links to /consent/:id, so the customer cannot reach the screen. | Add a notification effect to the customer linking to /consent/{id}. | small |
| F3 | admin-partner-panel TR-004 | Screen lists field names only (from documentSharingRule, not a share profile), no values, reason or 'no documents'; any signed-in account can answer for any referral and in any status. | Check viewer is the customer and status is CONSENT_REQUESTED; show purpose, field values, documents-not-shared line; use a share profile per referral type. | medium |
| F4 | admin-partner-panel EC-002 | Declining writes a record but leaves the referral in CONSENT_REQUESTED; there is also no way to withdraw a granted consent (TR-005). | Decline closes with DECLINED_BY_CUSTOMER; add Withdraw (customer and Support) that closes with WITHDRAWN_BY_CUSTOMER. | medium |
| F5 | admin-partner-panel TR-003 | Partner picker lists every partner (unreviewed, suspended, wrong category or district) and hand-off does not re-check partner status. | Filter to REVIEWED, agreement in date, matching category and district; re-check at consent request and hand-off; block creating FINANCE referrals (switch off by default). | medium |
| F6 | admin-complaints TR-019 | A fraud or wrong-owner report immediately sets the listing to HOLD by a SYSTEM actor, so one report takes a listing down; the ticket is NORMAL not CRITICAL. | Create a CRITICAL ticket with 'hold review pending', alert Admin, and hold only on an Admin decision (pending owner answer). | small |
| F7 | admin-complaints FR-004 | Decisions only store text: Hold listing does not hold, Refund opens no refund case; any role including Finance may pick any action and Support can close fraud tickets. | Restrict actions by role (hold Admin only; critical close Admin/Leadership), apply hold to the listing, link a refund case and block close while it is open. | medium |
| F8 | admin-complaints TR-012 | No outcome message or contact log: staff tick 'communication complete' by hand, and closing sends the staff's closure reason text to the complainant. No template screens. | Add 'Send outcome' (approved EN/HI/OD template) and 'Log contact/failed attempt' on the ticket; set the flag from those only. | medium |
| F9 | admin-site-visit TR-010 | Buyer's visit list opens a record popup where the buyer can Cancel the visit directly; the doc says a buyer may only ask and the visit must not change by itself. | Remove BUYER from cancel; keep only the change-request form. | small |
| F10 | admin-site-visit TR-016 | Buyer sees internal fields (readiness, mobile hash, lead, checked-by) and does not see meeting point or coordinator (marked staff only). | Give buyers a fixed view: listing, Requested/Scheduled/outcome label, slot, meeting point, coordinator name and type, open change request. | medium |
| F11 | admin-site-visit TR-008 | Field agents see every visit (and can create visits); no own-visit filter. | Filter list and detail to own visits for FIELD_AGENT and hide create, schedule, cancel, reschedule. | medium |
| F12 | admin-site-visit TR-011 | Reschedule just closes the visit: no new date asked, no linked new visit; the outcome page does not offer reschedule at all. | Ask the new date, create a linked REQUESTED visit, add reschedule to the outcome page. | small |
| F13 | admin-site-visit TR-014 | No way to flag an issue on a visit and no Admin hold/no-hold decision; a mismatch only notifies the verification lead and a visit complaint is NORMAL, not CRITICAL. | Add 'Flag a problem' (any state) creating siteVisitIssue, and Admin Hold/No hold with 20+ character reason; complaint CRITICAL. | medium |
| F14 | admin-site-visit TR-005 | Scheduling does not check the listing is still live, and coordinator is picked only from employees with no eligibility (owner/broker impossible) or clash check. | Add listing-live guard, coordinator list by type, and conflict warning with reasoned override. | medium |
| F15 | admin-site-visit TR-009 | Unassigned, outcome-overdue, listing-not-live, change-requested and past-slot flags are absent; the two flag-hour settings are saved but read nowhere. | Add computed flags column and filter using the two settings. | medium |
| F16 | admin-partner-panel TR-008 | No partner secure-link page and no manual hand-off confirmation of the exact details; choosing a channel only changes status. | Add a public NEW:partner-handoff-link page (code, view limit, acknowledge) and show the payload for phone hand-off. | medium |
| F17 | admin-partner-panel TR-015 | Admin has a one-click Reinstate; 'Mark reviewed' needs no review record and no second Admin. | Remove reinstate (back to PENDING_REVIEW); record a review and require a different Admin to approve. | small |
| F18 | admin-partner-panel TR-014 | No Stop hand-off action and no STOPPED_INCIDENT outcome; no 'asked for documents' incident type (EC-004). | Add Stop (reason 20+), which closes, opens an over-shared incident; add DATA_REQUEST_BLOCKED incident kind. | small |
| F19 | admin-complaints EC-001 | Each repeat report creates a new ticket; manual merge has no target ticket. | Same person+listing+type within 24h bumps reportCount; merge action asks the target ticket. | small |
| F20 | admin-complaints US-005 | Shared-link page has no Report button; details are mandatory on the form although optional in the document. | Add Report to the shared-link page; make details optional. | small |
| F21 | admin-complaints TR-005 | No unassigned, SLA at risk, link gap, hold-review pending, multiple reporters or message-pending flags; no Leadership view of escalated and critical tickets. | Add computed flags column/filter and an Escalated and Critical tab for Leadership. | medium |
| F22 | admin-complaints TR-017 | Run books have no screen although coverage claims FR-008 done; ticket page cannot add notes and its related lists are headed 'Knowledge base' and 'Incidents'. | Add run book tab with approval, add-note form, correct list headings. | medium |
| F23 | admin-site-visit TR-010 | Completed, no-show and failed can be recorded before the visit time; failed is allowed from pending readiness; attendance is not recorded. | Add time guard, limit fail to SCHEDULED, capture attendance. | small |
| F24 | admin-complaints PD-005 | Normal tickets get a 2-day first response. | Set first response to 3 days. | small |

## Monitoring operations and later phases

| # | Document | Now | Change | Size |
|---|---|---|---|---|
| G1 | admin-remote-monitoring-ops TR-014 | Alerts have no actions at all: Admin cannot suspect, dismiss or confirm; no site check task or outcome exists, so no alert can ever be handled. | Add suspect/dismiss/confirm transitions (confirm needs reviewed CROSSES site check), SITE_CHECK task kind and outcome. | large |
| G2 | admin-remote-monitoring-ops TR-010 | Field task form always saves status OK and geo UNKNOWN: no status flags, location, site-check outcome or NOT_VISITED/ACCESS_ISSUE; no alert is ever created; photos optional. | Add flag, location, outcome fields, photo/note rules, and create an urgent pending alert on a suspected flag. | medium |
| G3 | admin-remote-monitoring-ops TR-007 | A new request can never become ACTIVE: activate needs paidServiceOrderId, which is locked and never set for monitoring; free plans also forced through payment; scope, area, capacity not checked. | Create the payment order on plan selection (skip when free) and make Activate list every missing check. | medium |
| G4 | admin-remote-monitoring-ops TR-013 | Approve checks only summary length: an unchecked suspicion can reach the owner. | Block approve while the linked alert is open. | small |
| G5 | admin-remote-monitoring-ops TR-013 | No word check on the owner summary (guarantee, protected, illegal, trespass). | Add a blocklist guard on approve. | small |
| G6 | admin-remote-monitoring-ops TR-011 | Admin approves without seeing the report photos or earlier photos: the report detail shows no related photos or location. | Show photos (with geo or no-GPS mark) and earlier approved photos on report review. | medium |
| G7 | admin-remote-monitoring-ops TR-018 | No acceptance step; request is created on one button and scopeAckAt is never set. | Show plan scope plus standing note with a required accept box; save version and time. | small |
| G8 | admin-remote-monitoring-ops TR-004 | Area check ignores the service-area rows (any known district passes) and the owner is told the request was received even when not serviceable. | Match monitoringServiceArea (taluka over district), save monitoringInterest, show the unavailable message. | small |
| G9 | admin-remote-monitoring-ops TR-002 | Owner has no upload and no message; proof documents appear on no screen. | Add proof upload on the owner card and proof view (Admin only) on plan details. | medium |
| G10 | admin-remote-monitoring-ops TR-002 | Ownership is a free select, no reason or decider, and field agents can request proof or mark areas unserviceable. | Replace with an Admin-only decision (Verified / Ask proof / Accept limited) with reason. | small |
| G11 | admin-remote-monitoring-ops TR-008 | No visits are created on activation; staff must add each by hand. | Create routine visit tasks (and a setup walk if boundary unclear) on activate. | medium |
| G12 | admin-remote-monitoring-ops TR-005 | No screen to add or approve plans; requests use a service package name and fixed Quarterly. | Add a plans tab under monitoring settings (approver differs from author) and pick an approved plan per request. | medium |
| G13 | admin-remote-monitoring-ops TR-017 | Owner sees only a status badge, no next step. | Add a next-step line per status. | small |
| G14 | admin-remote-monitoring-ops EC-018 | Rejected report leaves the task SUBMITTED; agent cannot redo it or see the reason. | On reject set task back to ASSIGNED and show the reason on the agent task. | small |
| G15 | admin-remote-monitoring-ops TR-015 | No escalate action and no complaint is opened for access issues or confirmed encroachment. | Add escalate (and on confirm) that creates a linked complaint, critical for encroachment. | medium |
| G16 | admin-remote-monitoring-ops NFR-005 | Field agents get the whole monitoring admin (all plans, create and edit); Support, who creates and activates plans, has no access. | Give monitoring to Admin and Support; field agents use only My field tasks. | small |
| G17 | admin-remote-monitoring-ops TR-012 | Field task shows only the listing title; no location, boundary map or earlier photos. | Show plot map and earlier approved photos on the task. | medium |
| G18 | admin-remote-monitoring-ops TR-017 | Settings hold only plans-per-agent (and it is not used at activation); no review time limits or overdue flags. | Add the three time limits and overdue flags; apply the capacity cap in Activate. | small |
| G19 | partner-marketplace FR-001 | Public /roadmap lets Admin request and Leadership approve activation of the three deferred features in this phase. | Make the list read-only and name the present substitute (closed panel, support price help, manual monitoring). | small |
