# Plan

<!-- written by engines/contract.mjs plan; change contract.json, not this file -->

- Site: Bhoomi_Pe
- Business: ../Product-Requirements-Document
- Apps: apps/web, apps/mobile, apps/desktop
- Documents read: 60
- Pages: 256
- Components: 56
- Layouts: 6
- Entities: 135

## Pages

| # | Page | Route | What it is for | Layout | Components | Entities | On | From |
|---|---|---|---|---|---|---|---|---|
| 1 | home-and-search | / | Buyers land on search and browse | BrowseLayout | PageHeader, ListingFilters, TabBar, ListingDeck, ListingCards, Notice | searchEvent, listingImpressionEvent, interestLead, listing, geography | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/buyer/buyer-search.md, docs/products/buyer/buyer-map-view.md, docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 2 | search | /search | find land by place, price and size, as a list or on the map | BrowseLayout | PageHeader, ListingFilters, TabBar, ListingCards, PlotMap, StepQuestion | listing, geography, interestLead, searchEvent, listingImpressionEvent | web, mobile, desktop | docs/products/buyer/buyer-search.md, docs/products/buyer/buyer-map-view.md, docs/products/buyer/buyer-pdp.md |
| 3 | map-of-plots | /map | Satellite view of the chosen place with the plot lines on top, like the Bhunaksha map | MapLayout | PageHeader, ListingFilters, PlotMap, ListingCards | mapInteractionEvent, listing, boundaryGeometry, geography | web, mobile, desktop | docs/products/buyer/buyer-map-view.md, docs/products/buyer/buyer-search.md, docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 4 | property-page | /listings/:id | Price as the owner chose (exact, range or Price on Request), verified label, completeness label, where it is (boundary label), trust video with source and date, document summary with a caution note, and only the actions that make sense for this land | DetailLayout | PageHeader, PhotoGallery, ListingFacts, PlotMap, TrustContentList, DocumentList, RequestSheet, ReportSheet, ShareSheet, ListingCards | savedListing, buyerShareEvent, buyerLead, buyerLeadRoutingEvent, reportIntake, notifySubscription, complaint, siteVisit, listing, documentSummary, trustContent, boundaryGeometry, mediaAsset | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/buyer/buyer-search.md, docs/products/buyer/buyer-pdp.md, docs/products/buyer/buyer-share-save.md, docs/products/buyer/buyer-trust-content.md, docs/products/buyer/buyer-request-hub.md, docs/products/buyer/buyer-document-access.md, docs/products/admin/admin-complaints.md, docs/products/admin/admin-site-visit.md, docs/products/seller/seller-listing-submission.md, docs/products/seller/seller-listing-status.md, docs/products/broker/broker-lead-routing.md, docs/products/broker/broker-marketing-assets.md, docs/products/buyer/buyer-map-view.md, docs/products/admin/admin-payments-refunds.md, docs/products/buyer/buyer-financing-capture.md, prototype/BhoomiPe-project-hub.html |
| 5 | plot-map | /listings/:id/map | Verified boundary is a solid line and only for admin-approved geometry | MapLayout | PageHeader, PlotMap, ListingFacts | mapInteractionEvent, boundaryGeometry, landmarkCache, listing | web, mobile, desktop | docs/products/buyer/buyer-map-view.md, docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 6 | land-not-available | /listings/:id/unavailable | A land that stopped being live while you browsed shows a plain message and similar land, never an error and never old details | DetailLayout | PageHeader, ResultMessage, ListingCards | listing | web, mobile, desktop | docs/products/buyer/buyer-search.md, docs/products/buyer/buyer-pdp.md, docs/products/broker/broker-marketing-assets.md, docs/products/buyer/buyer-map-view.md, docs/products/buyer/buyer-share-save.md, docs/products/admin/admin-site-visit.md, prototype/BhoomiPe-project-hub.html |
| 7 | shared-link-opened | /s/:shareId | What a family member sees from a shared link: public details only, no sign-in | DetailLayout | PageHeader, PhotoGallery, ListingFacts, ReportSheet | buyerShareClickEvent, brokerShareClickEvent, listing, reportIntake | web, mobile, desktop | docs/products/broker/broker-marketing-assets.md, docs/products/buyer/buyer-search.md, docs/products/buyer/buyer-share-save.md, docs/products/buyer/buyer-pdp.md, docs/products/admin/admin-complaints.md, prototype/BhoomiPe-project-hub.html |
| 8 | reels-what-are-you-looking-for | /reels/start | Before the first reel the app asks what the person is after in one text box | StepLayout | PageHeader, StepQuestion | searchEvent, geography | web, mobile, desktop | docs/products/buyer/buyer-search.md, docs/products/buyer/buyer-trust-content.md, prototype/BhoomiPe-project-hub.html |
| 9 | reels-questions | /reels/questions | A follow-up question for something the description did not say | StepLayout | PageHeader, StepQuestion | searchEvent, geography | web, mobile, desktop | docs/products/buyer/buyer-search.md, docs/products/buyer/buyer-trust-content.md, prototype/BhoomiPe-project-hub.html |
| 10 | reels | /reels | A swipe-up feed of the verified clips only | FeedLayout | VideoFeed | savedListing, listingImpressionEvent, listing, trustContent | web, mobile, desktop | docs/products/buyer/buyer-search.md, docs/products/buyer/buyer-trust-content.md, prototype/BhoomiPe-project-hub.html |
| 11 | roadmap | /roadmap | read what comes in a later phase; nothing can be switched on here | DeskLayout | PageHeader, EntityTable | roadmapItem | web, mobile, desktop | docs/products/deferred/partner-marketplace.md |
| 12 | saved-plots | /buyer/saved | Guests can save for this visit | BrowseLayout | PageHeader, Notice, ListingCards | savedListing, listing | web, mobile, desktop | docs/products/buyer/buyer-share-save.md, docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 13 | my-activity | /buyer/activity | One place for visits, documents and deals | DeskLayout | PageHeader, TabBar, EntityTable | siteVisit, transactionMilestone, documentAccessRequest | web, mobile, desktop | docs/products/buyer/buyer-document-access.md, docs/products/admin/admin-site-visit.md, docs/products/buyer/buyer-request-hub.md, docs/products/buyer/buyer-pdp.md, docs/products/admin/admin-payments-refunds.md, prototype/BhoomiPe-project-hub.html |
| 14 | request-sent | /buyer/requests/:id/sent | A confirmation that says what happens next for each kind of request | StepLayout | PageHeader, ResultMessage | buyerLead, buyerLeadRoutingEvent | web, mobile, desktop | docs/products/buyer/buyer-request-hub.md, docs/products/buyer/buyer-financing-capture.md, docs/products/admin/admin-site-visit.md, prototype/BhoomiPe-project-hub.html |
| 15 | my-visits | /buyer/visits | The buyer sees Requested, then Scheduled with place and coordinator, then the outcome | DeskLayout | PageHeader, TabBar, EntityTable, RequestSheet | siteVisitChangeRequest, siteVisit | web, mobile, desktop | docs/products/buyer/buyer-request-hub.md, docs/products/admin/admin-site-visit.md, docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 16 | buyer-document-requests | /buyer/document-requests | follow the papers asked for | DeskLayout | PageHeader, TabBar, EntityTable | documentAccessRequest | web, mobile, desktop | docs/products/buyer/buyer-document-access.md |
| 17 | document-request-status | /buyer/document-requests/:id | Waiting for payment, being checked, ready, not approved with a reason, or access ended | DetailLayout | PageHeader, StatusSteps, Notice, RecordActions | documentAccessRequest, paidServiceOrder | web, mobile, desktop | docs/products/buyer/buyer-document-access.md, docs/products/admin/admin-payments-refunds.md, prototype/BhoomiPe-project-hub.html |
| 18 | document-bundle-and-payment | /buyer/documents/:listingId | Full documents need sign-in and a paid pack | DetailLayout | PageHeader, DocumentList, PriceBox | documentAccessRequest, paidServiceOrder, paymentTransaction, servicePackage, documentSummary | web, mobile, desktop | docs/products/buyer/buyer-document-access.md, docs/products/admin/admin-payments-refunds.md, docs/products/buyer/buyer-request-hub.md, docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 19 | view-a-document | /buyer/documents/view/:requestId | View only, watermarked with the buyer name, last 4 digits and time | DetailLayout | PageHeader, Notice, DocumentViewer | documentDeliveryEvent, documentAccessAuditLog, listingDocument, documentAccessRequest | web, mobile, desktop | docs/products/buyer/buyer-document-access.md, docs/products/admin/admin-payments-refunds.md, prototype/BhoomiPe-project-hub.html |
| 20 | buyer-payments | /buyer/payments | see payments and their state | DeskLayout | PageHeader, TabBar, EntityTable | paidServiceOrder | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md |
| 21 | my-payment | /buyer/payments/:id | The buyer’s view: pending, paid and waiting for permission, ready, being sorted out, refund in review | DetailLayout | PageHeader, PriceBox, StatusSteps, RecordActions | paidServiceOrder, paymentTransaction, refundCase, servicePackage | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md, docs/products/buyer/buyer-document-access.md, docs/products/buyer/buyer-monitoring-reports.md, docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 22 | my-deals | /buyer/deals | The buyer sees the stage in plain words, never gate checks, blockers or notes | DeskLayout | PageHeader, EntityTable | transactionMilestone | web, mobile, desktop | docs/products/buyer/buyer-booking-milestone.md, prototype/BhoomiPe-project-hub.html |
| 23 | deal-status | /buyer/deals/:id | Stage, what happens next, and a clear Do not transfer money warning at booking | DetailLayout | PageHeader, Notice, StatusSteps, AgreedPrice | transactionMilestone, milestoneTransitionLog, milestoneGateCheck | web, mobile, desktop | docs/products/buyer/buyer-booking-milestone.md, prototype/BhoomiPe-project-hub.html |
| 24 | financing-details | /buyer/financing | Optional | DetailLayout | PageHeader, Notice, EntityForm, EntityTable | financingNeed, buyerLead | web, mobile, desktop | docs/products/buyer/buyer-financing-capture.md, prototype/BhoomiPe-project-hub.html |
| 25 | my-land-monitoring | /buyer/monitoring | Approved reports and confirmed alerts only, always with the scope note on top | DeskLayout | PageHeader, Notice, StatusSteps, EntityTable, EntityForm | recheckRequest, fieldReport, encroachmentAlert, monitoringSubscription | web, mobile, desktop | docs/products/buyer/buyer-monitoring-reports.md, docs/products/admin/admin-payments-refunds.md, docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 26 | field-report | /buyer/monitoring/reports/:id | Notes, boundary walk, how sure we are of the place, and photos | DetailLayout | PageHeader, Notice, RecordDetail, PhotoGallery, PlotMap, EntityForm | recheckRequest, fieldReport, fieldReportPhoto | web, mobile, desktop | docs/products/buyer/buyer-monitoring-reports.md, docs/products/admin/admin-payments-refunds.md, docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 27 | record-the-agreed-price | /deals/:id/agreed-price | The listing broker or owner records the agreed price and date | DetailLayout | PageHeader, Notice, AgreedPrice | transactionMilestone, listing | web, mobile, desktop | docs/products/buyer/buyer-booking-milestone.md, prototype/BhoomiPe-project-hub.html |
| 28 | splash | /welcome | First open after download | StepLayout | BrandSplash |  | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/seller/seller-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 29 | choose-language | /signup/language | First screen asks the preferred language (English, Hindi, Odia) | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 30 | phone-number | /signup/phone | Phone number, +91 only | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/broker/broker-onboarding.md, docs/products/seller/seller-onboarding.md, docs/products/buyer/buyer-share-save.md, docs/products/buyer/buyer-pdp.md, docs/products/buyer/buyer-request-hub.md, docs/products/buyer/buyer-document-access.md, docs/products/admin/admin-payments-refunds.md, docs/products/admin/admin-site-visit.md, docs/products/admin/admin-complaints.md, prototype/BhoomiPe-project-hub.html |
| 31 | otp-code | /signup/otp | OTP valid 10 min, 5 SMS per hour, lock for 15 min after 5 wrong tries (this device only), call fallback with its own limit of 3 per hour | StepLayout | PageHeader, OtpCheck | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/seller/seller-onboarding.md, docs/products/buyer/buyer-request-hub.md, docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 32 | name-and-terms | /signup/name | Name and terms are asked only when the number has no account | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/seller/seller-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 33 | buy-or-sell | /signup/intent | Two choices, buy or sell | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 34 | whose-land-is-it | /signup/land | Own land, on behalf of the owner, or as a broker | StepLayout | PageHeader, StepQuestion | account, seller | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/broker/broker-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 35 | sign-ups-paused | /signup/paused | If the sign-up flag is rolled back, existing accounts stay and new sign-ups pause | StepLayout | PageHeader, ResultMessage |  | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 36 | login | /login | sign in as a person or as staff | StepLayout | BrandSplash, StepQuestion | account, persona | web, mobile, desktop | docs/products/user-onboarding-and-roles.md |
| 37 | continue-as | /continue-as | A returning user with more than one journey picks which one to continue in | StepLayout | PageHeader, SwitchAccount | account, listing, savedListing | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/broker/broker-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 38 | signed-in-on-another-phone | /signed-out/other-device | One device at a time | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 39 | suspended-account | /signed-out/suspended | Suspended accounts cannot sign in and are told to contact support | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 40 | updated-terms | /terms/updated | When the terms change, the person accepts the new version at their next sign-in | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 41 | 12-month-number-check | /reverify | Verified sellers and brokers inactive for 12 months (configurable) re-verify their number at next sign-in | StepLayout | PageHeader, OtpCheck | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 42 | invite-someone | /invite/new | The helper enters name and number and sends an invite by SMS or WhatsApp | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 43 | assisted-invite | /invite/:inviteId | Assisted sign-up is an invitation | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/seller/seller-onboarding.md, docs/products/broker/broker-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 44 | invite-sent | /invite/:inviteId/sent | The helper is recorded as the source and it cannot be changed later | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/seller/seller-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 45 | dashboard | /dashboard | see what needs attention, for the role the person has | BrowseLayout | PageHeader, StatCards, ListingCards, NotificationList | listing, notification, buyerLead, savedListing | web, mobile, desktop | docs/products/user-onboarding-and-roles.md |
| 46 | profile | /account | Phone change, optional email, add a journey and delete account all start here | DetailLayout | PageHeader, ProfileMenu, EntityForm | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 47 | add-a-journey | /account/journeys | Lists the journeys the person does not have yet | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 48 | change-phone-number | /account/phone | Verify the new number by OTP, refuse numbers that have an account, tell the old number, keep verification status | StepLayout | PageHeader, StepQuestion, OtpCheck | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 49 | phone-number-changed | /account/phone/done | Change is recorded with the time | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 50 | delete-account | /account/delete | Tell the person what is removed and what is kept by law | StepLayout | PageHeader, Notice, StepQuestion, OtpCheck | account, listing, transactionMilestone | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 51 | account-deleted | /account/deleted | After deletion the number can be used to sign up again | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 52 | recover-a-lost-number | /recover | Lost number: support checks identity again, moves the account, tells the old number | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 53 | recovery-requested | /recover/requested | Recovery is recorded with who did it and when | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 54 | notifications | /notifications | The seller is told on every status change | DeskLayout | PageHeader, NotificationList | notification | web, mobile, desktop | docs/products/seller/seller-listing-status.md, docs/products/seller/seller-onboarding.md, docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-complaints.md, docs/products/admin/admin-partner-panel.md, prototype/BhoomiPe-project-hub.html |
| 55 | sell | /sell | start selling land | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/seller/seller-listing-submission.md |
| 56 | seller-type | /sell/seller-type | Seller type: owner, developer or representative | StepLayout | PageHeader, StepQuestion | seller, account | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 57 | seller-address | /sell/address | Address and location only | StepLayout | PageHeader, StepQuestion | seller, account | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 58 | broker-operating-area | /sell/broker-area | One or more districts, optional pincodes | StepLayout | PageHeader, StepQuestion | broker, account | web, mobile, desktop | docs/products/broker/broker-onboarding.md, docs/products/broker/broker-lead-routing.md, docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 59 | seller-space | /seller | Listings can start before ID approval but stay held | DeskLayout | PageHeader, Notice, StatusSteps, StatCards, RecordActions | seller, kycReview, listing | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/seller/seller-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 60 | aadhaar-check | /seller/id-check | Aadhaar is the only ID method | StepLayout | PageHeader, Notice, StepQuestion, OtpCheck | kycReview, seller, account | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/broker/broker-onboarding.md, docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 61 | aadhaar-check-sent | /seller/id-check/sent | Status becomes in review | StepLayout | PageHeader, ResultMessage | kycReview, seller | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/broker/broker-onboarding.md, docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 62 | aadhaar-check-failed | /seller/id-check/failed | If the Aadhaar check fails, nothing is saved and the person can try again | StepLayout | PageHeader, ResultMessage | kycReview | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/broker/broker-onboarding.md, docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 63 | my-lands | /seller/listings | Everything a seller has listed in one place, in three tabs: Live, Not live and Sold | DeskLayout | PageHeader, TabBar, EntityTable | listing, transactionMilestone | web, mobile, desktop | docs/products/seller/seller-listing-submission.md, docs/products/seller/seller-listing-status.md, docs/products/user-onboarding-and-roles.md, docs/products/seller/seller-document-control.md, docs/products/seller/seller-demand-visibility.md, prototype/BhoomiPe-project-hub.html |
| 64 | list-land-form | /seller/listings/new/:step | Multi-step form | StepLayout | PageHeader, StepQuestion, PinPicker, PhotoPlan, DocumentList | listing, listingMedia, listingDocument, seller, broker | web, mobile, desktop | docs/products/seller/seller-listing-submission.md, docs/products/seller/seller-onboarding.md, docs/products/user-onboarding-and-roles.md, docs/products/seller/seller-listing-status.md, prototype/BhoomiPe-project-hub.html |
| 65 | same-plot-listed-twice | /seller/listings/duplicate | The same person cannot list the same plot twice | StepLayout | PageHeader, ResultMessage | listing | web, mobile, desktop | docs/products/seller/seller-listing-submission.md, docs/products/seller/seller-listing-status.md, prototype/BhoomiPe-project-hub.html |
| 66 | listing-status | /seller/listings/:id | Seller-facing status label, last update, what is missing, safe reason only, more-info request with the details that can be changed, edit, pause, appeal and withdraw | DetailLayout | PageHeader, StatusSteps, Notice, RecordDetail, RecordActions, AgreedPrice | listing, moreInfoRequest, verificationDecision | web, mobile, desktop | docs/products/seller/seller-listing-status.md, docs/products/seller/seller-listing-submission.md, docs/products/seller/seller-document-control.md, docs/products/seller/seller-demand-visibility.md, prototype/BhoomiPe-project-hub.html |
| 67 | listing-submitted | /seller/listings/:id/submitted | A listing ID is issued only when the minimum data is there | StepLayout | PageHeader, ResultMessage | listing, kycReview | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/seller/seller-listing-submission.md, docs/products/seller/seller-listing-status.md, prototype/BhoomiPe-project-hub.html |
| 68 | edit-listing | /seller/listings/:id/edit | Every field can be edited | DetailLayout | PageHeader, Notice, EntityForm, PinPicker, PhotoPlan | listing, moreInfoResponse, moreInfoRequest | web, mobile, desktop | docs/products/seller/seller-listing-status.md, docs/products/seller/seller-listing-submission.md, docs/products/seller/seller-document-control.md, docs/products/seller/seller-demand-visibility.md, prototype/BhoomiPe-project-hub.html |
| 69 | owners-documents | /seller/documents | Owners see each document and its review status, plus plain messages | DeskLayout | PageHeader, Notice, DocumentList | listingDocument | web, mobile, desktop | docs/products/seller/seller-listing-submission.md, docs/products/seller/seller-document-control.md, docs/products/seller/seller-listing-status.md, docs/products/seller/seller-demand-visibility.md, prototype/BhoomiPe-project-hub.html |
| 70 | buyer-demand | /seller/demand | Visits, shortlists and interest as three separate counts, weekly trend, a band against similar land nearby, a low-demand nudge | DeskLayout | PageHeader, DemandTrend, Notice | demandSnapshot | web, mobile, desktop | docs/products/seller/seller-document-control.md, docs/products/seller/seller-demand-visibility.md, docs/products/seller/seller-listing-status.md, prototype/BhoomiPe-project-hub.html |
| 71 | broker-space | /broker | Limited mode before ID approval, no payouts until verified | DeskLayout | PageHeader, Notice, StatusSteps, StatCards, RecordActions | broker, listing | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/broker/broker-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 72 | broker-my-work | /broker/work | One place for the broker: claims, deals, leads | DeskLayout | PageHeader, Notice, StatCards, EntityTable | attributionClaim, deal, buyerLead, buyerLeadRoutingEvent | web, mobile, desktop | docs/products/broker/broker-deal-dashboard.md, docs/products/broker/broker-commission-payout.md, docs/products/broker/broker-source-attribution.md, docs/products/broker/broker-dispute-resolution.md, prototype/BhoomiPe-project-hub.html |
| 73 | broker-my-claims | /broker/claims | Own claims only | DeskLayout | PageHeader, Notice, EntityTable | attributionClaim | web, mobile, desktop | docs/products/broker/broker-source-attribution.md, docs/products/broker/broker-dispute-resolution.md, prototype/BhoomiPe-project-hub.html |
| 74 | broker-record-a-claim | /broker/claims/new | Land source or buyer lead | DeskLayout | PageHeader, Notice, EntityForm | attributionClaim, attributionAuditLog, buyerLead, broker, listing | web, mobile, desktop | docs/products/broker/broker-source-attribution.md, docs/products/broker/broker-dispute-resolution.md, prototype/BhoomiPe-project-hub.html |
| 75 | broker-claim-details | /broker/claims/:id | Plain status messages | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | attributionDispute, attributionClaim | web, mobile, desktop | docs/products/broker/broker-source-attribution.md, docs/products/broker/broker-dispute-resolution.md, prototype/BhoomiPe-project-hub.html |
| 76 | broker-claim-recorded | /broker/claims/:id/recorded | The recorded time is shown and never changes | StepLayout | PageHeader, ResultMessage | attributionClaim | web, mobile, desktop | docs/products/broker/broker-source-attribution.md, docs/products/broker/broker-dispute-resolution.md, prototype/BhoomiPe-project-hub.html |
| 77 | broker-my-deals | /broker/deals | Read-only | DeskLayout | PageHeader, Notice, EntityTable | deal | web, mobile, desktop | docs/products/broker/broker-deal-dashboard.md, docs/products/broker/broker-commission-payout.md, prototype/BhoomiPe-project-hub.html |
| 78 | broker-deal-details | /broker/deals/:id | Stage, commission label, blocker and last update | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | deal, dealAuditLog | web, mobile, desktop | docs/products/broker/broker-deal-dashboard.md, docs/products/broker/broker-commission-payout.md, prototype/BhoomiPe-project-hub.html |
| 79 | broker-my-commission | /broker/payouts | A safe status per deal: not yet eligible, under review, on hold, approved, paid | DeskLayout | PageHeader, Notice, EntityTable | deal, commissionPayout | web, mobile, desktop | docs/products/broker/broker-dispute-resolution.md, docs/products/broker/broker-deal-dashboard.md, docs/products/broker/broker-commission-payout.md, prototype/BhoomiPe-project-hub.html |
| 80 | broker-leads-in-my-area | /broker/leads | Only verified brokers get leads | DeskLayout | PageHeader, Notice, EntityTable | buyerLead, buyerLeadRoutingEvent | web, mobile, desktop | docs/products/broker/broker-lead-routing.md, prototype/BhoomiPe-project-hub.html |
| 81 | broker-lead-details | /broker/leads/:id | Why you got it, the time you have, and what happens after a miss: it moves on, or stays with you and support is told | DetailLayout | PageHeader, Notice, StatusSteps, RecordDetail, RecordActions | buyerLeadRoutingEvent, buyerLead | web, mobile, desktop | docs/products/broker/broker-lead-routing.md, prototype/BhoomiPe-project-hub.html |
| 82 | broker-my-area | /broker/area | A district is required | DetailLayout | PageHeader, EntityForm | broker, geography | web, mobile, desktop | docs/products/broker/broker-lead-routing.md, prototype/BhoomiPe-project-hub.html |
| 83 | broker-share-a-plot | /broker/share | Public details only | DeskLayout | PageHeader, Notice, ListingCards, ShareSheet, EntityTable | brokerShareEvent, listing, broker, brokerShareClickEvent | web, mobile, desktop | docs/products/broker/broker-marketing-assets.md, prototype/BhoomiPe-project-hub.html |
| 84 | field-agent-link-who-you-are | /field-agent/join | External field agents sign up through a link: name, phone (OTP), company, area, ID proof | StepLayout | PageHeader, StepQuestion, OtpCheck | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 85 | field-agent-link-work-details | /field-agent/join/work | Company, operating area and ID proof | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 86 | field-agent-waiting-for-admin | /field-agent/waiting | No access until an Admin approves | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 87 | field-agent-approved | /field-agent/approved | Approved agents get the field agent role on the same phone-and-OTP account | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 88 | field-agent-rejected | /field-agent/rejected | Rejected agents are told | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 89 | field-assisted-signup | /field/assisted-signup | help a person sign up; they confirm on their own phone | DeskLayout | PageHeader, Notice, EntityForm, EntityTable | invite, account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md |
| 90 | my-field-tasks | /field/tasks | A field person’s own tasks only | DeskLayout | PageHeader, Notice, EntityTable | monitoringFieldTask, monitoringSubscription | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md, docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 91 | do-a-field-task | /field/tasks/:id | Send a report with located photos | DetailLayout | PageHeader, Notice, PlotMap, PhotoPlan, EntityForm | fieldReport, fieldReportPhoto, encroachmentAlert, monitoringFieldTask, monitoringSubscription | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 92 | field-check-list | /field/checks | The field team’s list of visits asked for by verifiers | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | fieldCheckTask | web, mobile, desktop | docs/products/admin/admin-boundary-validation.md, prototype/BhoomiPe-project-hub.html |
| 93 | field-check-send-boundary-and-photos | /field/checks/:id | The field team sends the boundary and photos | DetailLayout | PageHeader, PlotMap, PinPicker, PhotoPlan, EntityForm, RecordActions | fieldCheckTask, boundaryGeometry, mediaAsset, listing | web, mobile, desktop | docs/products/admin/admin-boundary-validation.md, prototype/BhoomiPe-project-hub.html |
| 94 | staff-sign-in | /staff/sign-in | Employees sign in through company login (mock) | StepLayout | PageHeader, StepQuestion | auditLog, account, employee | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 95 | staff-personal-number | /staff/personal-number | The employee proves their personal phone once with a code, so records owned by that phone count as theirs | StepLayout | PageHeader, StepQuestion, OtpCheck | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 96 | staff-home | /staff | Staff see only what their role allows | DeskLayout | PageHeader, Notice, DeskTiles | employee | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 97 | staff-work-queue | /staff/queue | An item that belongs to the employee's own customer account is blocked, recorded, and goes to someone else | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | auditLog, account, employee | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 98 | staff-access-switched-off | /staff/access-off | Immediate sign-out when access is switched off | StepLayout | PageHeader, ResultMessage | employee | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 99 | staff-session-ended | /staff/session-ended | Staff sign in again after 12 hours | StepLayout | PageHeader, ResultMessage | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 100 | employees | /admin/employees | Employee list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | account, employee | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 101 | new-employee-role | /admin/employees/new/role | Ten roles through teams, three options or fewer on each screen | StepLayout | PageHeader, StepQuestion | employee, role | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 102 | new-employee-details | /admin/employees/new/details | Name and company email (internal) or phone (external), plus personal phone for the staff-to-customer link | StepLayout | PageHeader, StepQuestion | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 103 | new-employee-access | /admin/employees/new/access | Individual permissions, temporary access with end date and named approver | StepLayout | PageHeader, StepQuestion | userPermissionGrant, permission | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 104 | new-employee-review | /admin/employees/new/review | Creating an Admin waits for a second Admin | StepLayout | PageHeader, StepQuestion | employee, permissionChangeRequest, role, userPermissionGrant | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 105 | new-employee-created | /admin/employees/new/done | Waiting state | StepLayout | PageHeader, ResultMessage | permissionChangeRequest | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 106 | employee-details | /admin/employees/:id | Switching off access is immediate | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | employee, auditLog, account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 107 | change-employee-access | /admin/employees/:id/access | Permission changes are saved with who and when | DetailLayout | PageHeader, Notice, EntityTable | userPermissionGrant, permissionChangeRequest, permission | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 108 | second-admin-approvals | /admin/approvals | A second Admin approves or rejects | DeskLayout | PageHeader, TabBar, EntityTable, RecordActions | permissionChangeRequest, auditLog, account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 109 | customer-accounts | /admin/accounts | Accounts with the five account states | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 110 | customer-account-details | /admin/accounts/:id | Admins and Legal / Risk Reviewers can suspend with a reason (covers every journey) | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | account, auditLog, seller, broker | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 111 | buyers-page-as-support-sees-it | /admin/accounts/:id/buyer-view | Support sees exactly what a buyer sees | BrowseLayout | PageHeader, Notice, PhotoGallery, ListingFacts, TrustContentList, DocumentList | listing, documentSummary, trustContent | web, mobile, desktop | docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 112 | field-agent-requests | /admin/field-agents | Admin approves or rejects partner agent requests | DeskLayout | PageHeader, Notice, EntityTable | account, employee | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 113 | account-recoveries | /admin/recoveries | Support checks identity again, moves the account, the old number is told | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | account, auditLog | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 114 | admin-recoveries-details | /admin/recoveries/:id | open one record of recoveries, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | account | web, mobile, desktop | docs/products/user-onboarding-and-roles.md |
| 115 | staff-audit-log | /admin/audit | Every creation, change, deactivation, approval and blocked attempt, with who and when | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | auditLog | web, mobile, desktop | docs/products/broker/broker-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 116 | admin-audit-details | /admin/audit/:id | open one record of audit, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | auditLog | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 117 | kyc-reviews | /admin/kyc | Human ID review queue | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | kycReview, seller, broker | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/broker/broker-onboarding.md, prototype/BhoomiPe-project-hub.html |
| 118 | kyc-decision | /admin/kyc/:id | Approve, reject or ask for more | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | kycReview, seller, broker, brokerKycAuditLog, account | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/broker/broker-onboarding.md, docs/products/user-onboarding-and-roles.md, prototype/BhoomiPe-project-hub.html |
| 119 | admin-kyc-brokers | /admin/kyc/brokers | work through the kyc brokers list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | broker, brokerKycDocument, kycReview | web, mobile, desktop | docs/products/broker/broker-onboarding.md |
| 120 | admin-kyc-brokers-details | /admin/kyc/brokers/:id | open one record of kyc brokers, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | broker | web, mobile, desktop | docs/products/broker/broker-onboarding.md |
| 121 | listing-reviews | /admin/verification | Review queue with the same-plot flag | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | listing | web, mobile, desktop | docs/products/seller/seller-listing-submission.md, docs/products/admin/admin-verification-decision.md, prototype/BhoomiPe-project-hub.html |
| 122 | listing-verification-decision | /admin/verification/:id | Go-live needs seller ID approved, ROR uploaded, plot number added and no open dispute | DetailLayout | PageHeader, PhotoGallery, ReviewChecklist, PlotMap, AiSuggestions, RecordDetail, RecordActions, RecordHistory | verificationDecision, verificationNextAction, listing, moreInfoRequest, kycReview, listingDocument, boundaryGeometry, mediaAsset, attributionDispute, moreInfoResponse | web, mobile, desktop | docs/products/seller/seller-onboarding.md, docs/products/seller/seller-listing-submission.md, docs/products/seller/seller-listing-status.md, docs/products/admin/admin-verification-decision.md, docs/products/admin/admin-ai-assist.md, prototype/BhoomiPe-project-hub.html |
| 123 | ai-suggestions-for-a-review | /admin/verification/:id/ai | Suggestions are always labelled as help, never a decision, and never show a percentage | DetailLayout | PageHeader, Notice, AiSuggestions | aiSuggestionView, aiSuggestionAction, aiDecisionLink, aiIncident, aiSuggestion, aiSignal | web, mobile, desktop | docs/products/admin/admin-support-portal.md, docs/products/admin/admin-ai-assist.md, prototype/BhoomiPe-project-hub.html |
| 124 | admin-verification-decisions | /admin/verification/decisions | work through the verification decisions list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | verificationDecision | web, mobile, desktop | docs/products/admin/admin-verification-decision.md |
| 125 | admin-verification-decisions-details | /admin/verification/decisions/:id | open one record of verification decisions, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | verificationDecision | web, mobile, desktop | docs/products/admin/admin-verification-decision.md |
| 126 | admin-verification-next-actions | /admin/verification/next-actions | work through the verification next actions list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | verificationNextAction | web, mobile, desktop | docs/products/admin/admin-verification-decision.md |
| 127 | admin-verification-next-actions-details | /admin/verification/next-actions/:id | open one record of verification next actions, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | verificationNextAction | web, mobile, desktop | docs/products/admin/admin-verification-decision.md |
| 128 | admin-verification-ai | /admin/verification/ai | work through the verification ai list | DeskLayout | PageHeader, TabBar, AiSuggestions | aiSuggestion, aiSuggestionView | web, mobile, desktop | docs/products/admin/admin-verification-decision.md |
| 129 | admin-verification-completion | /admin/verification/completion | work through the verification completion list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | completionItem, listing | web, mobile, desktop | docs/products/admin/admin-verification-decision.md |
| 130 | admin-verification-completion-details | /admin/verification/completion/:id | open one record of verification completion, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | completionItem | web, mobile, desktop | docs/products/admin/admin-verification-decision.md |
| 131 | listing-appeals | /admin/appeals | A separate queue | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | listing, verificationDecision | web, mobile, desktop | docs/products/seller/seller-listing-status.md, docs/products/admin/admin-verification-decision.md, prototype/BhoomiPe-project-hub.html |
| 132 | decide-an-appeal | /admin/appeals/:id | Accept the appeal (back to review) or uphold the rejection | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | verificationDecision, listing | web, mobile, desktop | docs/products/seller/seller-listing-status.md, docs/products/admin/admin-verification-decision.md, docs/products/seller/seller-listing-submission.md, prototype/BhoomiPe-project-hub.html |
| 133 | document-sharing-rules | /admin/sharing-rules | Admin sets what can be shared by document type, with a logged reason | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | listingDocument, documentAuditLog | web, mobile, desktop | docs/products/seller/seller-document-control.md, prototype/BhoomiPe-project-hub.html |
| 134 | admin-sharing-rules-details | /admin/sharing-rules/:id | open one record of sharing rules, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | documentSharingRule | web, mobile, desktop | docs/products/seller/seller-document-control.md |
| 135 | high-demand-listings | /admin/high-demand | Internal list of live listings by qualified leads in the last 7 days | DeskLayout | PageHeader, DemandTrend, EntityTable | demandSnapshot, listing | web, mobile, desktop | docs/products/seller/seller-demand-visibility.md, prototype/BhoomiPe-project-hub.html |
| 136 | buyer-requests | /admin/buyer-requests | Requests by type | DeskLayout | PageHeader, Notice, EntityTable | buyerLead, buyerLeadRoutingEvent | web, mobile, desktop | docs/products/buyer/buyer-request-hub.md, docs/products/admin/admin-crm-lead.md, prototype/BhoomiPe-project-hub.html |
| 137 | add-a-lead-by-hand | /admin/buyer-requests/new | Support enters a request that came by call or WhatsApp | DetailLayout | PageHeader, Notice, EntityForm | buyerLead, buyerLeadRoutingEvent, listing | web, mobile, desktop | docs/products/buyer/buyer-request-hub.md, docs/products/admin/admin-crm-lead.md, prototype/BhoomiPe-project-hub.html |
| 138 | buyer-request-details | /admin/buyer-requests/:id | What the buyer asked for, where it came from, and the actions this role may take | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | buyerLead, buyerLeadRoutingEvent, listing, siteVisit | web, mobile, desktop | docs/products/buyer/buyer-request-hub.md, docs/products/buyer/buyer-financing-capture.md, docs/products/admin/admin-support-portal.md, prototype/BhoomiPe-project-hub.html |
| 139 | document-requests | /admin/document-requests | Admin decides | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | documentAccessRequest | web, mobile, desktop | docs/products/buyer/buyer-document-access.md, prototype/BhoomiPe-project-hub.html |
| 140 | decide-a-document-request | /admin/document-requests/:id | The sharing rule per paper type is shown | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | documentAccessRequest, documentAccessAuditLog, listingDocument, paidServiceOrder | web, mobile, desktop | docs/products/buyer/buyer-document-access.md, prototype/BhoomiPe-project-hub.html |
| 141 | admin-documents | /admin/documents | work through the documents list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | listingDocument | web, mobile, desktop | docs/products/buyer/buyer-document-access.md |
| 142 | admin-documents-details | /admin/documents/:id | open one record of documents, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | listingDocument | web, mobile, desktop | docs/products/buyer/buyer-document-access.md |
| 143 | admin-documents-more-info | /admin/documents/more-info | work through the documents more info list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | moreInfoRequest, moreInfoResponse | web, mobile, desktop | docs/products/buyer/buyer-document-access.md |
| 144 | admin-documents-more-info-details | /admin/documents/more-info/:id | open one record of documents more info, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | moreInfoRequest | web, mobile, desktop | docs/products/buyer/buyer-document-access.md |
| 145 | admin-documents-notify | /admin/documents/notify | work through the documents notify list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | notifySubscription | web, mobile, desktop | docs/products/buyer/buyer-document-access.md |
| 146 | admin-documents-notify-details | /admin/documents/notify/:id | open one record of documents notify, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | notifySubscription | web, mobile, desktop | docs/products/buyer/buyer-document-access.md |
| 147 | trust-content-list | /admin/trust-content | Every piece goes Draft, Under review, Approved, Published | DeskLayout | PageHeader, Notice, EntityTable | trustContent | web, mobile, desktop | docs/products/buyer/buyer-trust-content.md, prototype/BhoomiPe-project-hub.html |
| 148 | upload-trust-content | /admin/trust-content/new | Linked to one land or one area, not both | DetailLayout | PageHeader, Notice, EntityForm | trustContent, trustContentAuditLog, listing, geography | web, mobile, desktop | docs/products/buyer/buyer-trust-content.md, docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 149 | review-trust-content | /admin/trust-content/:id | Review against listing facts | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | trustContent, trustContentAuditLog, listing | web, mobile, desktop | docs/products/buyer/buyer-trust-content.md, docs/products/buyer/buyer-pdp.md, prototype/BhoomiPe-project-hub.html |
| 150 | financing-needs | /admin/financing | Capture only | DetailLayout | PageHeader, StatCards, TabBar, EntityTable | financingNeed | web, mobile, desktop | docs/products/buyer/buyer-financing-capture.md, prototype/BhoomiPe-project-hub.html |
| 151 | financing-demand-report | /admin/financing/report | Counts by answer and district, with median budget and own money | DetailLayout | PageHeader, TabBar, StatCards, EntityTable | financingNeed | web, mobile, desktop | docs/products/buyer/buyer-financing-capture.md, prototype/BhoomiPe-project-hub.html |
| 152 | financing-need-details | /admin/financing/:id | Need, budget, own money, paper status and the partner-candidate flag | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | financingNeed, buyerLead | web, mobile, desktop | docs/products/buyer/buyer-financing-capture.md, prototype/BhoomiPe-project-hub.html |
| 153 | deals-for-support | /admin/deals | All deals and a Stale filter for 30 days without an update | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | transactionMilestone | web, mobile, desktop | docs/products/buyer/buyer-booking-milestone.md, prototype/BhoomiPe-project-hub.html |
| 154 | deal-stage-checks-and-blockers | /admin/deals/:id | Stages need a note, what happens next and who does it | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | transactionMilestone, milestoneTransitionLog, milestoneGateCheck, gateCheckOverride, milestoneBlocker, buyerLead, attributionClaim, documentAccessRequest, siteVisit | web, mobile, desktop | docs/products/buyer/buyer-booking-milestone.md, prototype/BhoomiPe-project-hub.html |
| 155 | field-reports-and-alerts | /admin/field-reports | Approve reports | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | fieldReport, encroachmentAlert | web, mobile, desktop | docs/products/buyer/buyer-monitoring-reports.md, docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 156 | review-a-report-or-alert | /admin/field-reports/:id | Approving sends the owner a push message | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | fieldReport, encroachmentAlert, monitoringAuditLog, fieldReportPhoto | web, mobile, desktop | docs/products/buyer/buyer-monitoring-reports.md, docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 157 | visit-window-setting | /admin/settings/visit-window | How far ahead a buyer can ask for a visit | DeskLayout | PageHeader, Notice, EntityForm | siteVisit, appSetting | web, mobile, desktop | docs/products/buyer/buyer-request-hub.md, docs/products/admin/admin-site-visit.md, prototype/BhoomiPe-project-hub.html |
| 158 | broker-desk | /admin/brokers | One door to everything about brokers | DeskLayout | PageHeader, StatCards, DeskTiles | attributionClaim, attributionDispute, deal | web, mobile, desktop | docs/products/broker/broker-source-attribution.md, docs/products/broker/broker-dispute-resolution.md, prototype/BhoomiPe-project-hub.html |
| 159 | broker-claims-list | /admin/brokers/claims | All claims with filters for new and duplicates | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | attributionClaim | web, mobile, desktop | docs/products/broker/broker-source-attribution.md, prototype/BhoomiPe-project-hub.html |
| 160 | decide-a-broker-claim | /admin/brokers/claims/:id | Broker, ID status, recorded time (never changes), duplicate side by side | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | attributionClaim, attributionAuditLog, attributionDispute, broker, listing, buyerLead | web, mobile, desktop | docs/products/broker/broker-source-attribution.md, docs/products/broker/broker-dispute-resolution.md, prototype/BhoomiPe-project-hub.html |
| 161 | broker-disputes-list | /admin/brokers/disputes | Open cases for Broker Operations and Admins | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | attributionDispute, attributionDisputeClaim | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 162 | decide-a-broker-dispute | /admin/brokers/disputes/:id | Recognise one claim (the others lose), reject all, ask for more, or send to leadership | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | attributionDispute, attributionDisputeAuditLog, attributionClaim, attributionDisputeClaim | web, mobile, desktop | docs/products/broker/broker-dispute-resolution.md, docs/products/broker/broker-source-attribution.md, prototype/BhoomiPe-project-hub.html |
| 163 | broker-deals-for-staff | /admin/brokers/deals | Admin view of broker deals | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | deal | web, mobile, desktop | docs/products/broker/broker-deal-dashboard.md, prototype/BhoomiPe-project-hub.html |
| 164 | change-a-broker-deal | /admin/brokers/deals/:id | Stage, commission, blocker, reassign | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | deal, dealAuditLog, attributionClaim | web, mobile, desktop | docs/products/broker/broker-deal-dashboard.md, docs/products/broker/broker-commission-payout.md, prototype/BhoomiPe-project-hub.html |
| 165 | broker-payouts | /admin/brokers/payouts | Finance sees amounts | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | deal, attributionClaim, commissionPayout | web, mobile, desktop | docs/products/broker/broker-commission-payout.md, prototype/BhoomiPe-project-hub.html |
| 166 | approve-and-record-a-payout | /admin/brokers/payouts/:id | Approve only when claim, dispute, broker ID, rule and Legal checks pass | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | deal, attributionClaim, broker, attributionDispute, commissionPayout | web, mobile, desktop | docs/products/broker/broker-dispute-resolution.md, docs/products/broker/broker-commission-payout.md, docs/products/broker/broker-deal-dashboard.md, prototype/BhoomiPe-project-hub.html |
| 167 | commission-rules | /admin/brokers/commission-rules | Most specific rule wins: region, state, then India | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | commissionRule | web, mobile, desktop | docs/products/broker/broker-commission-payout.md, prototype/BhoomiPe-project-hub.html |
| 168 | add-a-commission-rule | /admin/brokers/commission-rules/new | Flat or percent of the agreed price, due at token or after the full sale | DetailLayout | PageHeader, Notice, EntityForm | commissionRule | web, mobile, desktop | docs/products/broker/broker-commission-payout.md, docs/products/broker/broker-deal-dashboard.md, prototype/BhoomiPe-project-hub.html |
| 169 | commission-rule-details | /admin/brokers/commission-rules/:id | A rule is not used for payouts until Legal has vetted it | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | commissionRule | web, mobile, desktop | docs/products/broker/broker-commission-payout.md, prototype/BhoomiPe-project-hub.html |
| 170 | lead-routing-list | /admin/brokers/routing | Where every lead went, with the ones that need a person | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | buyerLead, buyerLeadRoutingEvent, routingSetting | web, mobile, desktop | docs/products/broker/broker-lead-routing.md, prototype/BhoomiPe-project-hub.html |
| 171 | lead-routing-details | /admin/brokers/routing/:id | Who covers it, the ranking and the weights | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | buyerLeadRoutingEvent, buyerLead, broker | web, mobile, desktop | docs/products/broker/broker-lead-routing.md, prototype/BhoomiPe-project-hub.html |
| 172 | broker-shares-and-clicks | /admin/brokers/shares | Shares, opens and enquiries per broker, and held messages | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | brokerShareEvent, brokerShareClickEvent | web, mobile, desktop | docs/products/broker/broker-marketing-assets.md, prototype/BhoomiPe-project-hub.html |
| 173 | what-a-share-card-held | /admin/brokers/shares/:id | The exact card contents are kept | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | brokerShareEvent, brokerShareClickEvent | web, mobile, desktop | docs/products/broker/broker-marketing-assets.md, prototype/BhoomiPe-project-hub.html |
| 174 | check-a-brokers-message | /admin/brokers/messages/:id | A message with a promise is held until a person allows it | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | brokerShareEvent | web, mobile, desktop | docs/products/broker/broker-marketing-assets.md, prototype/BhoomiPe-project-hub.html |
| 175 | broker-settings | /admin/brokers/settings | Daily claim limit, routing weights and decision reasons | DeskLayout | PageHeader, StatCards, TabBar, EntityTable |  | web, mobile, desktop | docs/products/broker/broker-dispute-resolution.md, docs/products/broker/broker-lead-routing.md, prototype/BhoomiPe-project-hub.html |
| 176 | operations-desk | /admin | One door to every admin tool | DeskLayout | PageHeader, StatCards, DeskTiles, EntityTable |  | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 177 | internal-pipeline | /admin/pipeline | Approved for internal use | DeskLayout | PageHeader, Notice, EntityTable | listing, verificationDecision | web, mobile, desktop | docs/products/admin/admin-verification-decision.md, prototype/BhoomiPe-project-hub.html |
| 178 | boundary-and-photo-reviews | /admin/boundary | Listings waiting for a boundary or photo check | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | boundaryGeometry, mediaAsset | web, mobile, desktop | docs/products/admin/admin-boundary-validation.md, prototype/BhoomiPe-project-hub.html |
| 179 | review-a-boundary-and-photos | /admin/boundary/:id | Set how sure we are and where it came from | DetailLayout | PageHeader, PlotMap, PhotoGallery, EntityForm, RecordActions, RecordHistory | boundaryGeometry, mediaAsset, fieldCheckTask, boundaryOverlapFlag, listing, listingDocument | web, mobile, desktop | docs/products/admin/admin-boundary-validation.md, docs/products/admin/admin-verification-decision.md, prototype/BhoomiPe-project-hub.html |
| 180 | admin-boundary-media | /admin/boundary/media | work through the boundary media list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | mediaAsset | web, mobile, desktop | docs/products/admin/admin-boundary-validation.md |
| 181 | admin-boundary-media-details | /admin/boundary/media/:id | open one record of boundary media, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | mediaAsset | web, mobile, desktop | docs/products/admin/admin-boundary-validation.md |
| 182 | buyer-follow-up-list | /admin/crm | Buyer leads for support | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | buyerLead, leadFollowUp, buyerRequirement | web, mobile, desktop | docs/products/admin/admin-crm-lead.md, prototype/BhoomiPe-project-hub.html |
| 183 | buyer-lead-details | /admin/crm/:id | What the buyer wants, how serious they are (set by support only), follow-ups, the land picked for them, and where to send them next | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | buyerLead, leadFollowUp, buyerRequirement, leadListingMatch | web, mobile, desktop | docs/products/admin/admin-crm-lead.md, docs/products/buyer/buyer-request-hub.md, prototype/BhoomiPe-project-hub.html |
| 184 | admin-crm-requirements | /admin/crm/requirements | work through the crm requirements list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | buyerRequirement | web, mobile, desktop | docs/products/admin/admin-crm-lead.md |
| 185 | what-the-buyer-wants | /admin/crm/requirements/:id | One record per lead | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | buyerRequirement, buyerLead | web, mobile, desktop | docs/products/admin/admin-crm-lead.md, docs/products/buyer/buyer-request-hub.md, prototype/BhoomiPe-project-hub.html |
| 186 | admin-crm-follow-ups | /admin/crm/follow-ups | work through the crm follow ups list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | leadFollowUp | web, mobile, desktop | docs/products/admin/admin-crm-lead.md |
| 187 | admin-crm-follow-ups-details | /admin/crm/follow-ups/:id | open one record of crm follow ups, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | leadFollowUp | web, mobile, desktop | docs/products/admin/admin-crm-lead.md |
| 188 | admin-crm-interest | /admin/crm/interest | work through the crm interest list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | interestLead | web, mobile, desktop | docs/products/admin/admin-crm-lead.md |
| 189 | admin-crm-interest-details | /admin/crm/interest/:id | open one record of crm interest, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | interestLead | web, mobile, desktop | docs/products/admin/admin-crm-lead.md |
| 190 | match-land-to-a-buyer | /admin/crm/matches | Live approved land only, up to 10 | DeskLayout | PageHeader, TabBar, MatchList | leadListingMatch, listing, buyerRequirement | web, mobile, desktop | docs/products/admin/admin-crm-lead.md, docs/products/buyer/buyer-request-hub.md, prototype/BhoomiPe-project-hub.html |
| 191 | site-visits-list | /admin/site-visits | Every visit with its status and flags | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | siteVisit, siteVisitChangeRequest, siteVisitIssue | web, mobile, desktop | docs/products/admin/admin-site-visit.md, prototype/BhoomiPe-project-hub.html |
| 192 | site-visit-settings | /admin/site-visits/settings | Hours before the two flags show | DeskLayout | PageHeader, Notice, EntityForm | appSetting | web, mobile, desktop | docs/products/admin/admin-site-visit.md, prototype/BhoomiPe-project-hub.html |
| 193 | admin-site-visits-changes | /admin/site-visits/changes | work through the site visits changes list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | siteVisitChangeRequest | web, mobile, desktop | docs/products/admin/admin-site-visit.md |
| 194 | admin-site-visits-changes-details | /admin/site-visits/changes/:id | open one record of site visits changes, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | siteVisitChangeRequest | web, mobile, desktop | docs/products/admin/admin-site-visit.md |
| 195 | site-visit-details | /admin/site-visits/:id | Readiness, schedule with an authorised coordinator, outcome, problems and the Admin hold decision | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | siteVisit, siteVisitAuditLog, siteVisitIssue, siteVisitChangeRequest, listing, buyerLead, siteVisitOutbox | web, mobile, desktop | docs/products/admin/admin-site-visit.md, docs/products/admin/admin-crm-lead.md, docs/products/buyer/buyer-request-hub.md, prototype/BhoomiPe-project-hub.html |
| 196 | record-a-visit-outcome | /admin/site-visits/:id/outcome | Outcome, who did not come, a reason when it failed or was cancelled, feedback, any problem found, and what happens next | DetailLayout | PageHeader, Notice, RecordDetail, RecordActions | siteVisit, siteVisitIssue, siteVisitAuditLog | web, mobile, desktop | docs/products/admin/admin-site-visit.md, prototype/BhoomiPe-project-hub.html |
| 197 | ai-safety-rules-overview | /admin/ai | Four parts of the app can get AI help | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | aiGuardrail | web, mobile, desktop | docs/products/admin/admin-ai-assist.md, prototype/BhoomiPe-project-hub.html |
| 198 | approve-or-switch-off-an-ai-feature | /admin/ai/features/:id | Draft, approve with at least two sources of checks, or switch off at once | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | aiGuardrail, aiAssistAuditLog | web, mobile, desktop | docs/products/admin/admin-ai-assist.md, prototype/BhoomiPe-project-hub.html |
| 199 | admin-ai-suggestions | /admin/ai/suggestions | work through the ai suggestions list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | aiSuggestion | web, mobile, desktop | docs/products/admin/admin-ai-assist.md |
| 200 | admin-ai-suggestions-details | /admin/ai/suggestions/:id | open one record of ai suggestions, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | aiSuggestion | web, mobile, desktop | docs/products/admin/admin-ai-assist.md |
| 201 | hide-ai-suggestions | /admin/ai/suppressions | Hide a suggestion from reviewers | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | aiSuppression, aiAssistAuditLog, aiSuggestion | web, mobile, desktop | docs/products/admin/admin-ai-assist.md, prototype/BhoomiPe-project-hub.html |
| 202 | admin-ai-suppressions-details | /admin/ai/suppressions/:id | open one record of ai suppressions, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | aiSuppression | web, mobile, desktop | docs/products/admin/admin-ai-assist.md |
| 203 | ai-corrections-and-incidents | /admin/ai/incidents | Corrections counted by pattern so a pattern with enough corrections can be found later | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | aiSuggestionAction, aiIncident | web, mobile, desktop | docs/products/admin/admin-ai-assist.md, prototype/BhoomiPe-project-hub.html |
| 204 | admin-ai-incidents-details | /admin/ai/incidents/:id | open one record of ai incidents, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | aiIncident | web, mobile, desktop | docs/products/admin/admin-ai-assist.md |
| 205 | payments-list | /admin/payments | Every order with its flags, every refund case, gateway messages that were not applied, and every waiver | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | paidServiceOrder, refundCase, paymentTransaction | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md, prototype/BhoomiPe-project-hub.html |
| 206 | order-details | /admin/payments/orders/:id | The three gates (paid, permission, ready) and every payment attempt | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | paidServiceOrder, refundCase, paymentAuditLog, paymentTransaction, gatewayEvent | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md, prototype/BhoomiPe-project-hub.html |
| 207 | admin-payments-refunds | /admin/payments/refunds | work through the payments refunds list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | refundCase | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md |
| 208 | decide-a-refund | /admin/payments/refunds/:id | A reason of 20 characters to approve or deny | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | refundCase, paidServiceOrder, paymentAuditLog, paymentTransaction | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md, prototype/BhoomiPe-project-hub.html |
| 209 | packages-and-prices | /admin/payments/packages | Finance prepares a package, a different Admin approves it | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | servicePackage | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md, prototype/BhoomiPe-project-hub.html |
| 210 | admin-payments-packages-details | /admin/payments/packages/:id | open one record of payments packages, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | servicePackage | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md |
| 211 | admin-payments-transactions | /admin/payments/transactions | work through the payments transactions list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | paymentTransaction, gatewayEvent, paymentOutbox | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md |
| 212 | admin-payments-transactions-details | /admin/payments/transactions/:id | open one record of payments transactions, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | paymentTransaction | web, mobile, desktop | docs/products/admin/admin-payments-refunds.md |
| 213 | complaints-list | /admin/complaints | Every ticket with its priority, status and flags | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | complaint, complaintLink | web, mobile, desktop | docs/products/admin/admin-complaints.md, prototype/BhoomiPe-project-hub.html |
| 214 | support-articles-and-run-books | /admin/complaints/knowledge | Approved articles, run books and outcome wording | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | knowledgeArticle, runBook, outcomeTemplate | web, mobile, desktop | docs/products/admin/admin-complaints.md, prototype/BhoomiPe-project-hub.html |
| 215 | admin-complaints-knowledge-details | /admin/complaints/knowledge/:id | open one record of complaints knowledge, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | knowledgeArticle | web, mobile, desktop | docs/products/admin/admin-complaints.md |
| 216 | complaint-details | /admin/complaints/:id | Owner, people, linked records, decision, history | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | complaint, complaintDecision, complaintNote, complaintContact, complaintLink, complaintAuditLog, complaintParty, complaintType, outcomeTemplate, complaintKnowledgeLink, complaintOutbox | web, mobile, desktop | docs/products/admin/admin-complaints.md, docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 217 | monitoring-plans-list | /admin/monitoring | Plans, reports and alerts in one place, with flags | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | monitoringSubscription, fieldReport, fieldReportPhoto | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 218 | monitoring-plan-details | /admin/monitoring/plans/:id | A plan starts only when the place is served, ownership is clear, the boundary is clear or accepted as limited, payment passed and a field person with room is assigned | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | monitoringSubscription, monitoringFieldTask, ownershipProofDocument, monitoringInterest, monitoringAuditLog, monitoringPlan, monitoringServiceArea, paidServiceOrder | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 219 | admin-monitoring-reports | /admin/monitoring/reports | work through the monitoring reports list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | fieldReport | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md |
| 220 | review-a-monitoring-report | /admin/monitoring/reports/:id | Approve with a summary, or reject with a reason | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | fieldReport, monitoringAuditLog, fieldReportPhoto | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md, docs/products/buyer/buyer-monitoring-reports.md, prototype/BhoomiPe-project-hub.html |
| 221 | admin-monitoring-alerts | /admin/monitoring/alerts | work through the monitoring alerts list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | encroachmentAlert, monitoringOutbox | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md |
| 222 | review-an-encroachment-alert | /admin/monitoring/alerts/:id | Suspected encroachment is urgent and the owner is not told | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | encroachmentAlert, monitoringFieldTask, monitoringAuditLog, fieldReport | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md, docs/products/buyer/buyer-monitoring-reports.md, prototype/BhoomiPe-project-hub.html |
| 223 | admin-monitoring-tasks | /admin/monitoring/tasks | work through the monitoring tasks list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | monitoringFieldTask | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md |
| 224 | admin-monitoring-tasks-details | /admin/monitoring/tasks/:id | open one record of monitoring tasks, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | monitoringFieldTask | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md |
| 225 | admin-monitoring-areas | /admin/monitoring/areas | work through the monitoring areas list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | monitoringServiceArea | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md |
| 226 | admin-monitoring-areas-details | /admin/monitoring/areas/:id | open one record of monitoring areas, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | monitoringServiceArea | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md |
| 227 | monitoring-settings | /admin/monitoring/settings | Places served, approved plans, how many plans one field person can look after, and the time limits (off until set) | DeskLayout | PageHeader, Notice, EntityForm | monitoringServiceArea, monitoringPlan, monitoringInterest, appSetting | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md, prototype/BhoomiPe-project-hub.html |
| 228 | access-requests | /admin/access | Change requests, what each role can do, and incidents | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | permissionChangeRequest, role, accessIncident, rolePermission | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 229 | ask-for-an-access-change | /admin/access/requests/new | Never your own access | DetailLayout | PageHeader, Notice, EntityForm | permissionChangeRequest, role, permission | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 230 | decide-an-access-request | /admin/access/requests/:id | Approve or reject with a reason | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | permissionChangeRequest, employee, userPermissionGrant, auditLog, permission | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 231 | admin-access-roles | /admin/access/roles | work through the access roles list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | role, rolePermission, permission | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 232 | what-a-role-can-do | /admin/access/roles/:id | Read only | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | role, rolePermission, permission | web, mobile, desktop | docs/products/user-onboarding-and-roles.md, docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 233 | admin-access-matrix | /admin/access/matrix | work through the access matrix list | DeskLayout | PageHeader, TabBar, AccessMatrix | role, permission, rolePermission | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 234 | access-incident | /admin/access/incidents/:id | Open, contained, resolved | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | accessIncident, auditLog | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 235 | admin-notifications | /admin/notifications | work through the notifications list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | notification | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 236 | admin-notifications-details | /admin/notifications/:id | open one record of notifications, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | notification | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 237 | admin-analytics | /admin/analytics | work through the analytics list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | analyticsEvent | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 238 | admin-analytics-details | /admin/analytics/:id | open one record of analytics, see its history and take the next step | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | analyticsEvent | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 239 | audit-log-search-and-export | /admin/audit-log | Search and filter | DeskLayout | PageHeader, EntityForm, EntityTable | auditExport, auditGap, auditLog, auditSeal | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md, prototype/BhoomiPe-project-hub.html |
| 240 | partner-referrals-list | /admin/partners | A closed panel only | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | partnerReferral, partner | web, mobile, desktop | docs/products/admin/admin-partner-panel.md, prototype/BhoomiPe-project-hub.html |
| 241 | admin-partners-all | /admin/partners/all | work through the partners all list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | partner, partnerContact | web, mobile, desktop | docs/products/admin/admin-partner-panel.md |
| 242 | new-referral | /admin/partners/referrals/new | A registered customer, an enabled kind of help, a reason, and no other open referral for the same help | DetailLayout | PageHeader, Notice, EntityForm | partnerReferral, partner, account | web, mobile, desktop | docs/products/admin/admin-partner-panel.md, prototype/BhoomiPe-project-hub.html |
| 243 | referral-details | /admin/partners/referrals/:id | Reviewed partner, then the customer’s okay, then a hand-off of only the listed details | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | partnerReferral, handoffPacket, referralAuditLog, partner, partnerContact, referralConsent, documentSharingRule | web, mobile, desktop | docs/products/admin/admin-partner-panel.md, prototype/BhoomiPe-project-hub.html |
| 244 | admin-partners-incidents | /admin/partners/incidents | work through the partners incidents list | DeskLayout | PageHeader, StatCards, TabBar, EntityTable | partnerIncident, referralOutbox | web, mobile, desktop | docs/products/admin/admin-partner-panel.md |
| 245 | partner-incident | /admin/partners/incidents/:id | Problems from partners: asked for papers, too much shared, misuse | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | partnerIncident, handoffAccessLog | web, mobile, desktop | docs/products/admin/admin-partner-panel.md, prototype/BhoomiPe-project-hub.html |
| 246 | partner-details | /admin/partners/:id | A partner is usable only when reviewed | DetailLayout | PageHeader, StatusSteps, RecordDetail, RecordActions, RecordHistory | partner, partnerReview, partnerContact | web, mobile, desktop | docs/products/admin/admin-partner-panel.md, prototype/BhoomiPe-project-hub.html |
| 247 | customer-consent | /consent/:referralId | The customer sees exactly what would be shared, with whom and until when | StepLayout | PageHeader, ConsentDetails | referralConsent, documentSharingRule, partner, partnerReferral | web, mobile, desktop | docs/products/admin/admin-partner-panel.md, prototype/BhoomiPe-project-hub.html |
| 248 | find-anything | /admin/find | Say what you want in plain words | DeskLayout | PageHeader, AskAnything, EntityTable | listing, buyerLead, siteVisit, complaint | web, mobile, desktop | docs/products/admin/admin-support-portal.md, prototype/BhoomiPe-project-hub.html |
| 249 | check-a-buyer-lead | /admin/find/lead | Details prepared from the request are shown to confirm or fix | DeskLayout | PageHeader, EntityForm, EntityTable | buyerRequirement, buyerLead | web, mobile, desktop | docs/products/admin/admin-support-portal.md, prototype/BhoomiPe-project-hub.html |
| 250 | phone-and-desktop | /admin/devices | The same task state on the phone and on the desktop portal | DeskLayout | PageHeader, DevicePreview | siteVisit, screen | web, mobile, desktop | docs/products/admin/admin-support-portal.md, prototype/BhoomiPe-project-hub.html |
| 251 | contact | /contact | ask a general question or a call back without a plot | DetailLayout | PageHeader, Notice, EntityForm | buyerLead, geography | web, mobile, desktop | docs/products/buyer/buyer-request-hub.md |
| 252 | partner-handoff | /partner/handoff/:id | a partner opens the details the customer agreed to, with a code and a view limit, and confirms receipt | StepLayout | PageHeader, OtpCheck, ConsentDetails, ResultMessage | handoffPacket, handoffAccessLog, partnerReferral, partnerContact | web, mobile, desktop | docs/products/admin/admin-partner-panel.md |
| 253 | request-access | /staff/request-access | a staff member who was refused sees which role is needed and asks for it | DetailLayout | PageHeader, Notice, EntityForm | permissionChangeRequest, role, auditLog | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 254 | access-incidents | /admin/access/incidents | open, contain and resolve access incidents | DeskLayout | PageHeader, TabBar, EntityTable, EntityForm | accessIncident | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 255 | access-review | /admin/access/review | find too many admins, and access that is unused or ends soon | DeskLayout | PageHeader, TabBar, StatCards, EntityTable | employee, userPermissionGrant, auditLog | web, mobile, desktop | docs/products/admin/admin-rbac-audit.md |
| 256 | monitoring-plan-catalog | /admin/monitoring/plan-catalog | write and approve the monitoring plans an owner can choose; the approver is another person | DeskLayout | PageHeader, TabBar, EntityTable, EntityForm | monitoringPlan | web, mobile, desktop | docs/products/admin/admin-remote-monitoring-ops.md |

## Journeys

| Journey | Who | Step | What they do | Page | Then |
|---|---|---|---|---|---|
| first-sign-up | New person signing up with a phone number | splash | Opens the app for the first time | splash | language |
| first-sign-up | New person signing up with a phone number | language | Picks English, Hindi or Odia | choose-language | phone or paused |
| first-sign-up | New person signing up with a phone number | paused | Is told new sign-ups are paused; existing accounts can still sign in | sign-ups-paused | end: Comes back later |
| first-sign-up | New person signing up with a phone number | phone | Enters a +91 number | phone-number | otp |
| first-sign-up | New person signing up with a phone number | otp | Enters the code; asks for a call after a failed delivery; is locked after 5 wrong tries and waits | otp-code | name or otp or phone |
| first-sign-up | New person signing up with a phone number | name | Gives name as on Aadhaar and accepts terms and privacy; account is created only now | name-and-terms | intent or home |
| first-sign-up | New person signing up with a phone number | intent | Chooses buy, sell, or not now (asked again next time) | buy-or-sell | land or home |
| first-sign-up | New person signing up with a phone number | land | Says whose land: own, on behalf of owner, or as broker | whose-land-is-it | seller-branch or broker-branch |
| first-sign-up | New person signing up with a phone number | seller-branch | Starts the seller journey | seller-type | end: Continues in seller-profile-and-id-check |
| first-sign-up | New person signing up with a phone number | broker-branch | Starts the broker journey | broker-operating-area | end: Broker profile started |
| first-sign-up | New person signing up with a phone number | home | Lands in the app, or on the action started as a guest | home-and-search | end: Signed in as buyer |
| returning-person | Person with an account, possibly with several roles | login | Chooses to sign in | login | otp |
| returning-person | Person with an account, possibly with several roles | otp | Verifies the number with a code | otp-code | terms or recheck or pick or home or blocked |
| returning-person | Person with an account, possibly with several roles | blocked | Is told the account is suspended | suspended-account | end: Blocked until support restores it |
| returning-person | Person with an account, possibly with several roles | terms | Accepts the new terms version | updated-terms | recheck or pick or home |
| returning-person | Person with an account, possibly with several roles | recheck | Seller or broker inactive 12 months re-verifies the number | 12-month-number-check | pick or home |
| returning-person | Person with an account, possibly with several roles | pick | With several journeys, picks which to continue as | continue-as | home or add |
| returning-person | Person with an account, possibly with several roles | home | Uses the app; a sign-in on another phone signs this one out | dashboard | other or add or change or delete |
| returning-person | Person with an account, possibly with several roles | other | Is told why they were signed out | signed-in-on-another-phone | end: Signs in again |
| returning-person | Person with an account, possibly with several roles | add | Adds buyer, seller or broker on the same account; details not asked again | add-a-journey | end: Journey added |
| returning-person | Person with an account, possibly with several roles | change | Verifies a new number that has no account | change-phone-number | changed |
| returning-person | Person with an account, possibly with several roles | changed | Is told the old number has been informed | phone-number-changed | end: Number changed |
| returning-person | Person with an account, possibly with several roles | delete | Asks to delete; refused while listings are live or deals open | delete-account | deleted or mylands |
| returning-person | Person with an account, possibly with several roles | mylands | Closes or withdraws the listings first | my-lands | end: Comes back to delete later |
| returning-person | Person with an account, possibly with several roles | deleted | Is told what is removed and what is kept | account-deleted | end: Account deleted |
| lost-number-or-suspended | Person who lost the number or was suspended, and the support staff who help | phone | Cannot receive the code and chooses lost number | phone-number | recover or susp |
| lost-number-or-suspended | Person who lost the number or was suspended, and the support staff who help | susp | Suspended person is told so and how to reach support | suspended-account | end: Waits for support to restore |
| lost-number-or-suspended | Person who lost the number or was suspended, and the support staff who help | recover | Gives old number, new number and reason | recover-a-lost-number | requested |
| lost-number-or-suspended | Person who lost the number or was suspended, and the support staff who help | requested | Is told support will check identity | recovery-requested | queue |
| lost-number-or-suspended | Person who lost the number or was suspended, and the support staff who help | queue | Support opens the request | account-recoveries | decide |
| lost-number-or-suspended | Person who lost the number or was suspended, and the support staff who help | decide | Support checks identity (fresh ID check for sellers and brokers), moves the number or refuses; old number is told | admin-recoveries-details | end: Account recovered, or request refused |
| assisted-sign-up | Person helped by a field agent or support, and the helper | send | Helper enters name and number and sends an SMS or WhatsApp invite | invite-someone | sent |
| assisted-sign-up | Person helped by a field agent or support, and the helper | sent | Helper sees who was invited and that the source is recorded | invite-sent | open |
| assisted-sign-up | Person helped by a field agent or support, and the helper | open | Person opens the invite on their own phone; if expired they can still sign up normally | assisted-invite | phone or later |
| assisted-sign-up | Person helped by a field agent or support, and the helper | later | Ignores or finds the invite expired | splash | end: No account exists |
| assisted-sign-up | Person helped by a field agent or support, and the helper | phone | Enters their own number | phone-number | otp |
| assisted-sign-up | Person helped by a field agent or support, and the helper | otp | Verifies the code themselves | otp-code | terms |
| assisted-sign-up | Person helped by a field agent or support, and the helper | terms | Accepts terms and privacy themselves | name-and-terms | end: Account created with the helper recorded |
| field-agent-joining | External field agent and the approving Admin | who | Gives name and phone, confirms by code | field-agent-link-who-you-are | work |
| field-agent-joining | External field agent and the approving Admin | work | Gives partner company, operating area and ID proof | field-agent-link-work-details | wait |
| field-agent-joining | External field agent and the approving Admin | wait | Waits with no access | field-agent-waiting-for-admin | review |
| field-agent-joining | External field agent and the approving Admin | review | Admin approves or rejects, recorded with who and when | field-agent-requests | ok or no |
| field-agent-joining | External field agent and the approving Admin | no | Is told the request was rejected | field-agent-rejected | end: No access |
| field-agent-joining | External field agent and the approving Admin | ok | Is told they are approved | field-agent-approved | signin |
| field-agent-joining | External field agent and the approving Admin | signin | Signs in with phone and code | login | tasks |
| field-agent-joining | External field agent and the approving Admin | tasks | Sees their field work | my-field-tasks | end: Working as field agent |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | type | Chooses owner, developer or representative (companies and no-Aadhaar owners cannot continue in Phase 1) | seller-type | address |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | address | Gives address; profile is created | seller-address | space |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | space | Sees what is allowed now and what is blocked; can leave and return | seller-space | aadhaar or list |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | list | Starts a listing before approval; it is held from going live | list-land-form | end: Continues in list-land-and-review |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | aadhaar | Verifies with Aadhaar and a code | aadhaar-check | sent or failed |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | failed | Nothing saved; tries again or not now | aadhaar-check-failed | aadhaar or space |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | sent | Status is in review | aadhaar-check-sent | review |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | review | Staff approve, hold for more information or reject with a reason category; Lead takes it after 24 hours | kyc-decision | notify |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | notify | Seller is notified of the result | notifications | approved or rejected |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | approved | Sees approval; documents and buyer contact unlock | seller-space | end: Verified seller |
| seller-profile-and-id-check | Land owner, developer or representative becoming a seller | rejected | Sees reason category; reapplies after 24 hours (3 tries, then Admin approval) | seller-space | end: Reapplies later or stays unverified |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | form | Picks role first, then land details, price or range, photos, documents, terms; saves a draft anytime | list-land-form | form or dup or draft or submitted |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | draft | Leaves with a draft (missing fields or a declared dispute) and returns | my-lands | form or status |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | dup | Same plot already listed by them: is shown that listing | same-plot-listed-twice | status |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | submitted | Gets a listing ID and notification | listing-submitted | status |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | status | Follows status, sees what is missing and safe reasons, can withdraw | listing-status | info or review or reject or gone |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | info | Answers a more-info request (up to three) | edit-listing | status |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | review | Staff check ROR, plot number, seller ID and disputes, then approve, hold or reject | listing-verification-decision | live or reject |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | live | Listing is live to buyers | property-page | end: Live |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | reject | Sees rejection and next steps; may appeal twice within 30 days unless final | listing-status | appeal or gone |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | appeal | A different admin decides within 5 working days | decide-an-appeal | live or gone |
| list-land-and-review | Seller (or broker or representative) listing a piece of land | gone | Withdrawn or finally not approved | my-lands | end: Record kept, not visible to buyers |
| live-listing-care | Seller with a live listing | lands | Filters listings by status and opens one | my-lands | status |
| live-listing-care | Seller with a live listing | status | Sees status, last update and score; edits, pauses or withdraws | listing-status | edit or docs or demand or paused or gone |
| live-listing-care | Seller with a live listing | edit | Price change stays live (3 a month, warned before the 4th); other edits pause it for review | edit-listing | end: Saved or sent to review |
| live-listing-care | Seller with a live listing | paused | Paused; resuming sends it to review | listing-status | end: Hidden from buyers until reviewed |
| live-listing-care | Seller with a live listing | docs | Sees each document and its review status; no buyer requests shown | owners-documents | end: Documents checked |
| live-listing-care | Seller with a live listing | demand | Sees visits, shortlists, interest, trend, peer band | buyer-demand | nudge or done |
| live-listing-care | Seller with a live listing | nudge | Taps the nudge to fix price or photos, or dismisses it for 7 days | edit-listing | end: Listing improved or nudge dismissed |
| live-listing-care | Seller with a live listing | done | Leaves with no action | buyer-demand | end: Comes back later |
| live-listing-care | Seller with a live listing | gone | Withdraws the listing | my-lands | end: Removed from buyers |
| broker-joins-and-gets-verified | New broker selling someone else's land | choose | Chooses "as a broker" | whose-land-is-it | area |
| broker-joins-and-gets-verified | New broker selling someone else's land | area | Picks one or more districts and optional pincodes; an existing number adds the journey to that account | broker-operating-area | limited or held |
| broker-joins-and-gets-verified | New broker selling someone else's land | limited | Works in limited mode and starts Aadhaar authentication; a failure saves nothing and can be retried | broker-space | limited or review |
| broker-joins-and-gets-verified | New broker selling someone else's land | held | Sees only that the profile is being checked; answers support questions; can still buy | broker-space | dupdecide |
| broker-joins-and-gets-verified | New broker selling someone else's land | dupdecide | Assignee confirms different person, merges or rejects, with a reason; extends time if needed | admin-kyc-brokers-details | limited or rejected or merged |
| broker-joins-and-gets-verified | New broker selling someone else's land | merged | Is told the profile was merged into the existing one | broker-space | end: No second broker profile |
| broker-joins-and-gets-verified | New broker selling someone else's land | review | Broker Ops approves, rejects or asks for more | admin-kyc-brokers-details | approved or more or rejected |
| broker-joins-and-gets-verified | New broker selling someone else's land | more | Reads what is needed and repeats Aadhaar | broker-space | review |
| broker-joins-and-gets-verified | New broker selling someone else's land | rejected | Sees reason category; waits 24 hours; after three needs Admin approval | broker-space | review or stopped |
| broker-joins-and-gets-verified | New broker selling someone else's land | stopped | Chooses not to reapply | broker-space | end: Stays unverified: no leads, no payout |
| broker-joins-and-gets-verified | New broker selling someone else's land | approved | Gets verified flag; listings, leads and payouts open up | broker-space | end: Verified broker |
| admin-adds-offline-broker | Admin helping an offline broker | add | Enters name, phone, districts and a mandatory note | admin-kyc-brokers | invite or exists |
| admin-adds-offline-broker | Admin helping an offline broker | exists | Is told the number already has a broker profile | admin-kyc-brokers | end: Uses the existing profile |
| admin-adds-offline-broker | Admin helping an offline broker | invite | Broker confirms with OTP on own phone, or says not now | assisted-invite | active or notnow |
| admin-adds-offline-broker | Admin helping an offline broker | notnow | Leaves the invitation unanswered | assisted-invite | end: Profile stays inactive |
| admin-adds-offline-broker | Admin helping an offline broker | active | Starts Aadhaar verification | broker-space | end: broker-joins-and-gets-verified takes over |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | work | Opens the broker work page | broker-my-work | record |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | record | Records land source or buyer lead with consent; own duplicate or 11th claim of the day is refused | broker-record-a-claim | recorded or refused |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | refused | Reads why the claim was not accepted | broker-record-a-claim | end: Nothing recorded |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | recorded | Sees the recorded time | broker-claim-recorded | status |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | status | Sees a plain status: under review or duplicate check | broker-claim-details | decide or dispute |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | decide | Ops marks recognised or not recognised with a reason | decide-a-broker-claim | outcome |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | dispute | Ops or Leadership compares claims, waits for evidence, escalates or decides | decide-a-broker-dispute | outcome |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | outcome | Sees Recognised or Not Recognised only; may appeal twice within 30 days | broker-my-claims | appeal or done |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | appeal | A different admin or Leadership keeps or reopens the decision | decide-a-broker-dispute | done |
| broker-claim-and-dispute | Broker protecting a contribution, and Broker Ops | done | Reads the final label | broker-my-claims | end: Claim closed |
| lead-to-area-broker | Verified broker and support | ask | Buyer sends a request on a listing | property-page | leads or nobroker |
| lead-to-area-broker | Verified broker and support | nobroker | No verified broker covers the area, so support keeps it | lead-routing-details | end: Support handles the buyer |
| lead-to-area-broker | Verified broker and support | leads | Broker sees the new lead; unverified brokers get none | broker-leads-in-my-area | detail |
| lead-to-area-broker | Verified broker and support | detail | Sees why and the time left (8 AM to 9 PM clock) | broker-lead-details | contact or miss |
| lead-to-area-broker | Verified broker and support | contact | Contacts the buyer and marks it | broker-lead-details | end: Lead answered in time |
| lead-to-area-broker | Verified broker and support | miss | Lead moves to next broker, or support is told; support may override with a reason | lead-routing-details | leads or stays |
| lead-to-area-broker | Verified broker and support | stays | No other broker: support follows up | lead-routing-details | end: Support told |
| share-a-plot | Broker, the buyer who receives it, and Broker Ops | pick | Picks a live plot, contact and language; adds an optional message | broker-share-a-plot | warn or held or open |
| share-a-plot | Broker, the buyer who receives it, and Broker Ops | warn | Sees last shared date and whether opened; reshares or cancels | broker-share-a-plot | open or cancel |
| share-a-plot | Broker, the buyer who receives it, and Broker Ops | cancel | Cancels | broker-share-a-plot | end: Nothing sent |
| share-a-plot | Broker, the buyer who receives it, and Broker Ops | held | A message with a claim waits for a person | check-a-brokers-message | pick or no |
| share-a-plot | Broker, the buyer who receives it, and Broker Ops | no | Reads why the message was not allowed | broker-share-a-plot | pick or cancel |
| share-a-plot | Broker, the buyer who receives it, and Broker Ops | open | Recipient opens public details only | shared-link-opened | live or gone or report |
| share-a-plot | Broker, the buyer who receives it, and Broker Ops | report | Recipient reports the message and Ops checks it | check-a-brokers-message | end: Message reviewed |
| share-a-plot | Broker, the buyer who receives it, and Broker Ops | live | Views the plot | property-page | end: Buyer can enquire |
| share-a-plot | Broker, the buyer who receives it, and Broker Ops | gone | Plot no longer live: sees a plain message and similar land | land-not-available | end: No old details shown |
| deal-and-commission | Broker, staff and Finance | rule | Admin sets flat or percent rule and due point; Legal vets it | add-a-commission-rule | list |
| deal-and-commission | Broker, staff and Finance | list | Broker sees own deals, filtered by stage or district; empty state if none | broker-my-deals | deal |
| deal-and-commission | Broker, staff and Finance | deal | Sees stage, commission label, blocker and last update; dispute shows only Dispute Pending | broker-deal-details | move or pay |
| deal-and-commission | Broker, staff and Finance | move | Staff move stage, drop or reassign with a reason; both brokers told | change-a-broker-deal | list |
| deal-and-commission | Broker, staff and Finance | pay | Finance checks claim, broker, dispute and terms; approves, holds or rejects, then records the payment | approve-and-record-a-payout | mine |
| deal-and-commission | Broker, staff and Finance | mine | Broker sees not yet eligible, on hold, approved or paid | broker-my-commission | end: Commission status known |
| support-finds-and-checks | Support team member on phone or desktop | find | Types a plain-words request; sees the filters understood and can change them | find-anything | results or unclear |
| support-finds-and-checks | Support team member on phone or desktop | unclear | Is asked to narrow it, or told nothing matched | find-anything | find or giveup |
| support-finds-and-checks | Support team member on phone or desktop | giveup | Stops searching | find-anything | end: Nothing changed |
| support-finds-and-checks | Support team member on phone or desktop | results | Opens a record the role allows; search never acts | find-anything | prep |
| support-finds-and-checks | Support team member on phone or desktop | prep | Checks prepared lead details and fixes wrong ones | check-a-buyer-lead | saved or giveup |
| support-finds-and-checks | Support team member on phone or desktop | saved | Confirms; corrections are recorded with name and time | buyer-request-details | end: Lead qualified |
| guest-finds-land | Guest buyer | open | Lands without signing in and picks a place or opens search | home-and-search | search |
| guest-finds-land | Guest buyer | search | Searches a village or district and filters by budget and land type; hidden-price land stays in as Price on Request | search | card or none or bad or map |
| guest-finds-land | Guest buyer | bad | Enters a negative budget or a minimum above the maximum and is told the filter is not valid | search | search |
| guest-finds-land | Guest buyer | none | No land found or area outside the launch districts; reads the matching message | search | leave or notnow |
| guest-finds-land | Guest buyer | leave | Leaves a mobile number to hear when land is verified | search | end: Interest recorded for the supply team |
| guest-finds-land | Guest buyer | notnow | Does not leave a number | search | end: Leaves; the search is still recorded |
| guest-finds-land | Guest buyer | map | Switches to map and taps a pin | map-of-plots | card |
| guest-finds-land | Guest buyer | card | Opens a plot | property-page | stale or read |
| guest-finds-land | Guest buyer | stale | The plot stopped being live while browsing; sees a plain message and similar land | land-not-available | search |
| guest-finds-land | Guest buyer | read | Reads price, boundary label, documents summary and trust content | property-page | end: Has enough to decide on a next step |
| check-the-boundary | Buyer checking where the land is | page | Sees the map block with its boundary label and opens the full plot map | property-page | plot |
| check-the-boundary | Buyer checking where the land is | plot | Sees solid Verified, dashed Approximate with a warning, or a pin with Boundary Pending | plot-map | fail or done |
| check-the-boundary | Buyer checking where the land is | fail | Map cannot load; reads village, taluka, district and distance to the nearest town | plot-map | done |
| check-the-boundary | Buyer checking where the land is | done | Returns to the property page | property-page | end: Knows how sure the boundary is |
| save-and-share-with-family | Guest or signed-in buyer and a family member | page | Taps Save, or Share | property-page | prompt or share or failed |
| save-and-share-with-family | Guest or signed-in buyer and a family member | failed | Save fails and a retry message shows; the button stays on Save | property-page | page |
| save-and-share-with-family | Guest or signed-in buyer and a family member | prompt | As a guest sees saved plots and a prompt to sign in to keep them | saved-plots | signin or later |
| save-and-share-with-family | Guest or signed-in buyer and a family member | signin | Signs in; session saves move to the account | phone-number | back |
| save-and-share-with-family | Guest or signed-in buyer and a family member | later | Not now | saved-plots | end: Saves last for this visit only |
| save-and-share-with-family | Guest or signed-in buyer and a family member | back | Comes back; a plot that is no longer live is named and marked, and can be removed | saved-plots | end: Shortlist kept |
| save-and-share-with-family | Guest or signed-in buyer and a family member | share | Sends the card by WhatsApp or copies the link (marked as a buyer share) | property-page | open |
| save-and-share-with-family | Guest or signed-in buyer and a family member | open | Family member opens it without sign-in and sees public details only | shared-link-opened | view or gone |
| save-and-share-with-family | Guest or signed-in buyer and a family member | view | Opens the full listing | property-page | end: Family can judge the plot |
| save-and-share-with-family | Guest or signed-in buyer and a family member | gone | The plot is no longer live | land-not-available | end: Sees a plain message and similar land |
| ask-for-help-on-a-plot | Buyer using the request hub | hub | Picks callback or financing, or visit, documents or booking | property-page | guest or signin or noconsent |
| ask-for-help-on-a-plot | Buyer using the request hub | noconsent | Submits without ticking consent and is refused | property-page | hub |
| ask-for-help-on-a-plot | Buyer using the request hub | signin | Guest choosing visit, documents or booking signs in first and comes back to the same request | phone-number | visit or docs or later |
| ask-for-help-on-a-plot | Buyer using the request hub | later | Not now | property-page | end: No request is created |
| ask-for-help-on-a-plot | Buyer using the request hub | guest | Guest gives name, mobile and consent and is asked to confirm the number by OTP | property-page | confirm or skip |
| ask-for-help-on-a-plot | Buyer using the request hub | confirm | Confirms the number | otp-code | end: Request with support; counts as interest for the owner |
| ask-for-help-on-a-plot | Buyer using the request hub | skip | Skips confirmation | property-page | end: Request still reaches support but is not counted as interest |
| ask-for-help-on-a-plot | Buyer using the request hub | visit | Picks a date from tomorrow up to 14 days ahead and a time | property-page | wait |
| ask-for-help-on-a-plot | Buyer using the request hub | docs | Picks a shareable document and pays for the pack | document-bundle-and-payment | wait |
| ask-for-help-on-a-plot | Buyer using the request hub | wait | Waits and follows the status under My activity | my-activity | sched or change |
| ask-for-help-on-a-plot | Buyer using the request hub | change | Asks to reschedule or cancel; support follows up by call | my-visits | sched |
| ask-for-help-on-a-plot | Buyer using the request hub | sched | Sees scheduled date, place and coordinator, then the outcome | my-visits | end: Request handled |
| support-qualifies-a-lead | Support and sales executive | queue | Opens the request queue, or records a phone or WhatsApp enquiry | buyer-requests | add or lead |
| support-qualifies-a-lead | Support and sales executive | add | Enters name, mobile, type, source and an offline note; it is routed like an app request | add-a-lead-by-hand | lead |
| support-qualifies-a-lead | Support and sales executive | lead | Calls the buyer | buyer-lead-details | spam or unreach or req |
| support-qualifies-a-lead | Support and sales executive | spam | Blocks an abusive or spam lead with a reason | buyer-lead-details | end: Lead leaves the queue and cannot be routed |
| support-qualifies-a-lead | Support and sales executive | unreach | Buyer does not answer; sets a future follow-up date and comes back later | buyer-lead-details | lead or stop |
| support-qualifies-a-lead | Support and sales executive | stop | Closes the lead | buyer-lead-details | end: Closed |
| support-qualifies-a-lead | Support and sales executive | req | Records one requirement: places, budget, purpose, timeline, who decides, financing signal | what-the-buyer-wants | match |
| support-qualifies-a-lead | Support and sales executive | match | Sees up to 10 live plots, preferred district first, and saves the relevant ones | match-land-to-a-buyer | none or intent |
| support-qualifies-a-lead | Support and sales executive | none | No approved plot matches; tells the buyer and sets a follow-up | match-land-to-a-buyer | lead |
| support-qualifies-a-lead | Support and sales executive | intent | Sets intent; lowering it needs a reason; routes a serious buyer | buyer-lead-details | visit or nurture |
| support-qualifies-a-lead | Support and sales executive | nurture | Buyer is not ready; follow-up date is set | buyer-lead-details | end: Shows as overdue if the date passes |
| support-qualifies-a-lead | Support and sales executive | visit | Routed to a site visit | site-visit-details | end: Visit being arranged |
| publish-trust-content | Content team and reviewer | new | Adds a video for one listing or one area with source, date and language, and submits | upload-trust-content | review |
| publish-trust-content | Content team and reviewer | review | Reviewer checks it against listing facts | review-trust-content | edit or reject or pub |
| publish-trust-content | Content team and reviewer | edit | Asks for changes with a reason; team edits and resubmits | review-trust-content | review |
| publish-trust-content | Content team and reviewer | reject | Rejects it | review-trust-content | end: Never shown to buyers |
| publish-trust-content | Content team and reviewer | pub | Published; buyers see it with source, date and language, or a neutral placeholder if none | property-page | live or bad |
| publish-trust-content | Content team and reviewer | live | Buyer plays it | property-page | end: Builds confidence |
| publish-trust-content | Content team and reviewer | bad | Found overclaiming, fake or duplicate; pulled back or removed and the source flagged | review-trust-content | end: Hidden from buyers at once |
| guest-buys-document-pack | Guest buyer | summary | Reads the free document list with labels and caution note | property-page | open-bundle or notify or not-now |
| guest-buys-document-pack | Guest buyer | notify | Asks to be told when a paper under review is ready | property-page | end: Told later, then comes back to the property |
| guest-buys-document-pack | Guest buyer | not-now | Decides not to ask for full papers yet | property-page | end: Leaves; no lead or request is created |
| guest-buys-document-pack | Guest buyer | open-bundle | Sees what the paid pack holds and chooses a paper; restricted ones are refused | document-bundle-and-payment | sign-in or request |
| guest-buys-document-pack | Guest buyer | sign-in | Signs in with phone and OTP and returns to the pack | phone-number | request |
| guest-buys-document-pack | Guest buyer | request | Requests the pack (an open request is shown instead of a second one) | document-bundle-and-payment | pay |
| guest-buys-document-pack | Guest buyer | pay | Reads fee, inclusions and terms and accepts | my-payment | end: Payment recorded; continues in paying-for-a-service |
| paying-for-a-service | Signed-in buyer paying | open | Opens the unpaid order with fee, inclusions and terms | my-payment | success or failed or pending or cancel |
| paying-for-a-service | Signed-in buyer paying | cancel | Cancels before paying | my-payment | end: Order cancelled, nothing charged |
| paying-for-a-service | Signed-in buyer paying | failed | Sees the payment failed and retries | my-payment | open |
| paying-for-a-service | Signed-in buyer paying | pending | Sees payment pending and checks status; a retry is blocked | my-payment | success or failed or not-now |
| paying-for-a-service | Signed-in buyer paying | not-now | Leaves and returns later from My activity | my-activity | open |
| paying-for-a-service | Signed-in buyer paying | success | Paid, waiting for permission | my-payment | ready or refund-review |
| paying-for-a-service | Signed-in buyer paying | ready | Team approves; request shows ready | document-request-status | view |
| paying-for-a-service | Signed-in buyer paying | view | Opens the watermarked view-only paper | view-a-document | end: Delivered |
| paying-for-a-service | Signed-in buyer paying | refund-review | Sees refund under review; new access is blocked | my-payment | refunded or denied |
| paying-for-a-service | Signed-in buyer paying | refunded | Refund confirmed | my-payment | end: Money returned, no new access |
| paying-for-a-service | Signed-in buyer paying | denied | Refund denied and order returns to its earlier status | my-payment | ready |
| document-request-review-and-return | Buyer and document reviewer | list | Buyer comes back and opens a document request | my-activity | waiting or expired-open |
| document-request-review-and-return | Buyer and document reviewer | waiting | Sees waiting for payment or being checked | document-request-status | queue or not-now |
| document-request-review-and-return | Buyer and document reviewer | not-now | Nothing to do yet | document-request-status | end: Returns when notified |
| document-request-review-and-return | Buyer and document reviewer | queue | Reviewer picks the oldest waiting request | document-requests | decide |
| document-request-review-and-return | Buyer and document reviewer | decide | Approves, or rejects with a reason | decide-a-document-request | approved or rejected |
| document-request-review-and-return | Buyer and document reviewer | rejected | Buyer sees not approved and the reason | document-request-status | end: Request closed |
| document-request-review-and-return | Buyer and document reviewer | approved | Buyer views the watermarked paper, no download | view-a-document | end: Viewed |
| document-request-review-and-return | Buyer and document reviewer | expired-open | Opens after the access period and is refused | view-a-document | buy-again |
| document-request-review-and-return | Buyer and document reviewer | buy-again | Buys again and sends a new request | document-bundle-and-payment | end: New request awaiting payment |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | deals | Buyer sees stage, next step and expected contact only | my-deals | status |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | status | Sees the do-not-transfer-money warning and, if none, that no visit is recorded | deal-status | price or wait or paid-outside |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | wait | No change yet | deal-status | end: Returns later; support follows up on stale deals |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | price | Owner or listing broker records price and date after offline talks | record-the-agreed-price | buyer-check |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | buyer-check | Buyer accepts the price or disputes it | deal-status | support or dispute |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | dispute | Buyer says the price is wrong | deal-status | support |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | paid-outside | Support records a payment made outside the app and escalates it | deal-stage-checks-and-blockers | support |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | support | Support reviews blockers and checks; moves stage with note and next action | deal-stage-checks-and-blockers | override or progress or drop |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | override | Admin overrides a failed check with a written reason | deal-stage-checks-and-blockers | progress |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | progress | Records agreement, registration, then closes; payment route stays blocked | deal-stage-checks-and-blockers | end: Deal closed |
| deal-booking-to-registration | Buyer on a deal, listing owner or broker, support and Admin | drop | Drops the deal with a reason | deal-stage-checks-and-blockers | end: Deal dropped, buyer sees it stopped |
| financing-need-capture | Buyer needing finance and support | ask | Chooses Financing help and submits | property-page | sent |
| financing-need-capture | Buyer needing finance and support | sent | Reads that support will call; no loan is promised | request-sent | details or later |
| financing-need-capture | Buyer needing finance and support | later | Does not add details now | request-sent | end: Support calls later |
| financing-need-capture | Buyer needing finance and support | details | Optionally enters need, budget, own money and paper checklist | financing-details | queue |
| financing-need-capture | Buyer needing finance and support | queue | Support opens the need | financing-needs | call |
| financing-need-capture | Buyer needing finance and support | call | Records the call using the approved script | financing-need-details | handoff or close |
| financing-need-capture | Buyer needing finance and support | handoff | Flags a partner hand-off candidate | financing-need-details | report |
| financing-need-capture | Buyer needing finance and support | close | Closes a need with no interest | financing-need-details | end: Closed |
| financing-need-capture | Buyer needing finance and support | report | Admin reads counts by answer and district with medians | financing-demand-report | end: Demand measured |
| owner-monitoring | Land owner living away | home | Sees the scope banner and monitoring status | my-land-monitoring | request or pending or reports or alert or delayed |
| owner-monitoring | Land owner living away | request | Asks for monitoring on own land | my-land-monitoring | pay or refused |
| owner-monitoring | Land owner living away | refused | Area not served or a plan already exists | my-land-monitoring | end: Not activated |
| owner-monitoring | Land owner living away | pay | Pays for the monitoring plan | my-payment | pending |
| owner-monitoring | Land owner living away | pending | Active with no approved report yet | my-land-monitoring | end: Waits for first visit |
| owner-monitoring | Land owner living away | delayed | Sees an overdue visit marked Delayed | my-land-monitoring | end: Waits; team reschedules |
| owner-monitoring | Land owner living away | alert | After a push, sees a confirmed alert | my-land-monitoring | end: Support contacts the owner |
| owner-monitoring | Land owner living away | reports | Opens an approved report with notes, location confidence and photos | field-report | recheck or done |
| owner-monitoring | Land owner living away | done | Nothing to raise | field-report | end: Up to date |
| owner-monitoring | Land owner living away | recheck | Sends a recheck with a note; button then shows in progress | my-land-monitoring | end: Recheck requested |
| staff-review-monitoring | Monitoring Admin | queue | Opens waiting reports and suspected alerts | field-reports-and-alerts | report or alert |
| staff-review-monitoring | Monitoring Admin | report | Approves with owner summary or rejects | review-a-monitoring-report | shown or hidden |
| staff-review-monitoring | Monitoring Admin | shown | Approval notifies the owner | review-a-monitoring-report | end: Report visible to owner |
| staff-review-monitoring | Monitoring Admin | hidden | Rejects | review-a-monitoring-report | end: Owner never sees it |
| staff-review-monitoring | Monitoring Admin | alert | Confirms or dismisses a suspected alert | review-an-encroachment-alert | confirmed or dismissed |
| staff-review-monitoring | Monitoring Admin | confirmed | Confirms | review-an-encroachment-alert | end: Owner sees Alert Confirmed and gets a push |
| staff-review-monitoring | Monitoring Admin | dismissed | Dismisses | review-an-encroachment-alert | end: Owner never sees it |
| finance-refunds-and-packages | Finance and a second Admin | list | Checks orders, flags, duplicates and refund cases | payments-list | order or package |
| finance-refunds-and-packages | Finance and a second Admin | order | Reads gates and attempts; waives (Admin) or opens a refund case | order-details | decide or waived or none |
| finance-refunds-and-packages | Finance and a second Admin | none | Nothing to do | order-details | end: Closed |
| finance-refunds-and-packages | Finance and a second Admin | waived | Waiver with reason moves the request to review | order-details | end: Request continues without payment |
| finance-refunds-and-packages | Finance and a second Admin | decide | Approves or denies with a 20+ character reason | decide-a-refund | execute or denied |
| finance-refunds-and-packages | Finance and a second Admin | denied | Denies | decide-a-refund | end: Order returns to its earlier status |
| finance-refunds-and-packages | Finance and a second Admin | execute | A different person executes; the gateway confirms or fails | decide-a-refund | end: Refunded, or failed and retried |
| finance-refunds-and-packages | Finance and a second Admin | package | Finance drafts a new price version; another Admin activates it | packages-and-prices | end: Package on sale |
| verifier-decides-listing | Verifier or verification lead reviewing a submitted land listing | queue | Opens the review queue and picks a listing | listing-reviews | review |
| verifier-decides-listing | Verifier or verification lead reviewing a submitted land listing | review | Reads documents, boundary confidence, photos, risk flags, same-plot listings and past decisions; begins review | listing-verification-decision | approve or blocked or more-info or hold or reject or internal |
| verifier-decides-listing | Verifier or verification lead reviewing a submitted land listing | blocked | Sees Verified refused (MAJOR mismatch, no ROR, KYC not approved, or no second reviewer) | listing-verification-decision | fix-boundary or more-info or hold |
| verifier-decides-listing | Verifier or verification lead reviewing a submitted land listing | fix-boundary | Re-checks the boundary and clears or downgrades the mismatch with a reason | review-a-boundary-and-photos | review |
| verifier-decides-listing | Verifier or verification lead reviewing a submitted land listing | approve | Gives a reason of 20+ characters, and a different second reviewer if high risk | listing-verification-decision | end: Listing is Verified and visible to buyers; decision recorded |
| verifier-decides-listing | Verifier or verification lead reviewing a submitted land listing | more-info | Lists the required items and requests more information | listing-verification-decision | end: Pending info; seller told exactly what to send; next action open; comes back to the queue |
| verifier-decides-listing | Verifier or verification lead reviewing a submitted land listing | hold | Places it on hold with a reason (also from Verified) | listing-verification-decision | end: Hidden from buyers at once; Legal/Risk owns the next action |
| verifier-decides-listing | Verifier or verification lead reviewing a submitted land listing | reject | Rejects with a reason and category; marks final if fake or disputed | listing-verification-decision | end: Rejected; seller sees a safe reason and may appeal unless final |
| verifier-decides-listing | Verifier or verification lead reviewing a submitted land listing | internal | Approves for internal use only | listing-verification-decision | end: Internal pipeline only; never in buyer search |
| appeal-decided | A different admin deciding a rejected seller's appeal | appeals | Opens the separate appeal queue | listing-appeals | decide |
| appeal-decided | A different admin deciding a rejected seller's appeal | decide | Reads the appeal reason and the earlier decision; decides as a new cycle | listing-verification-decision | self or approve or reject-again |
| appeal-decided | A different admin deciding a rejected seller's appeal | self | The admin who rejected it tries to decide and is refused | listing-verification-decision | end: Refused; another admin must take it |
| appeal-decided | A different admin deciding a rejected seller's appeal | approve | Approves with a reason | listing-verification-decision | end: Listing live |
| appeal-decided | A different admin deciding a rejected seller's appeal | reject-again | Rejects again with a reason | listing-verification-decision | end: Rejected; no appeal after the second or a final rejection |
| boundary-and-media-review | Verifier / GIS reviewer | list | Opens listings waiting for a boundary or photo check | boundary-and-photo-reviews | open |
| boundary-and-media-review | Verifier / GIS reviewer | open | Sees pin or polygon, overlap warning and photos with geo-tag state | review-a-boundary-and-photos | approve or weak or mismatch or photos |
| boundary-and-media-review | Verifier / GIS reviewer | approve | Sets confidence and source and approves for display | review-a-boundary-and-photos | end: Buyers see dashed Approximate or solid Verified boundary |
| boundary-and-media-review | Verifier / GIS reviewer | weak | Only a pin or an unclear document map: keeps low confidence and requests a field check | review-a-boundary-and-photos | field |
| boundary-and-media-review | Verifier / GIS reviewer | field | Field person sends boundary and geo-tagged photos, or nothing yet | field-check-send-boundary-and-photos | open or wait |
| boundary-and-media-review | Verifier / GIS reviewer | wait | Waits for the field result | review-a-boundary-and-photos | end: Buyers see pin only, Boundary Pending |
| boundary-and-media-review | Verifier / GIS reviewer | mismatch | Flags a mismatch as Minor or Major with a reason | review-a-boundary-and-photos | end: Major blocks Verified until cleared |
| boundary-and-media-review | Verifier / GIS reviewer | photos | Approves or rejects each photo with a reason | admin-boundary-media-details | end: Only approved photos reach buyers |
| ai-assisted-review | Reviewer using AI suggestions | task | Opens a review; suggestions are prepared but never block | listing-verification-decision | see or manual |
| ai-assisted-review | Reviewer using AI suggestions | see | Reads the labelled suggestion with evidence and signals | ai-suggestions-for-a-review | respond or report or flag or manual |
| ai-assisted-review | Reviewer using AI suggestions | respond | Confirms, corrects or dismisses | admin-ai-suggestions-details | decide |
| ai-assisted-review | Reviewer using AI suggestions | flag | Confirms or overrides a suspect-document flag before rejecting that document | admin-ai-suggestions-details | decide |
| ai-assisted-review | Reviewer using AI suggestions | report | Reports unsafe or wrong output | ai-corrections-and-incidents | end: Output hidden, incident open |
| ai-assisted-review | Reviewer using AI suggestions | manual | AI not available, uncertain or conflicting: reviews by hand | listing-verification-decision | decide |
| ai-assisted-review | Reviewer using AI suggestions | decide | Makes and logs the human decision | listing-verification-decision | end: Decision stored with what the AI said |
| access-change | Admin (requester) and second admin | ask | Asks for a role change for someone else with a reason | ask-for-an-access-change | own or applied or pending |
| access-change | Admin (requester) and second admin | own | Tries to change own access | ask-for-an-access-change | end: Refused |
| access-change | Admin (requester) and second admin | applied | Change that is not admin-level applies at once | decide-an-access-request | end: New access active and logged |
| access-change | Admin (requester) and second admin | pending | Admin-level change waits for a second admin | decide-an-access-request | approve or reject or expire or cancel |
| access-change | Admin (requester) and second admin | approve | Second admin (not requester or subject) approves | decide-an-access-request | end: Role changed, logged |
| access-change | Admin (requester) and second admin | reject | Second admin rejects with a reason | decide-an-access-request | end: Nothing granted |
| access-change | Admin (requester) and second admin | expire | Nobody answers in 7 days | decide-an-access-request | end: Expired; nothing granted |
| access-change | Admin (requester) and second admin | cancel | Requester cancels | decide-an-access-request | end: Cancelled |
| blocked-staff-asks | Staff member refused an action | blocked | Staff is refused (no permission or own record); the block is logged | staff-work-queue | request or stop |
| blocked-staff-asks | Staff member refused an action | stop | Leaves it for now | staff-work-queue | end: Goes to someone else or waits |
| blocked-staff-asks | Staff member refused an action | request | Asks for the permission with a reason | request-access | decide |
| blocked-staff-asks | Staff member refused an action | decide | Admin approves (with end date if temporary) or rejects | decide-an-access-request | end: Access granted until its date, or refused |
| admin-investigates | Admin investigating from the audit trail | search | Admin searches the log and exports with a reason | audit-log-search-and-export | incident or done |
| admin-investigates | Admin investigating from the audit trail | done | Nothing wrong found | audit-log-search-and-export | end: Export recorded |
| admin-investigates | Admin investigating from the audit trail | incident | Opens an incident, contains it, records actions taken | access-incident | end: Incident resolved |
| buyer-site-visit | Buyer | open-plot | Opens a live listing and taps Site visit | property-page | sign-in or pick-slot or not-live |
| buyer-site-visit | Buyer | sign-in | Guest signs in before booking a visit | phone-number | pick-slot or not-now |
| buyer-site-visit | Buyer | not-now | Closes without booking | property-page | end: No visit created |
| buyer-site-visit | Buyer | not-live | Listing stopped being live while browsing | land-not-available | end: No visit; similar land shown |
| buyer-site-visit | Buyer | pick-slot | Picks one exact date and time (tomorrow to 14 days) and sends | property-page | sent |
| buyer-site-visit | Buyer | sent | Reads that the visit is requested and a confirmation call will follow | request-sent | waiting |
| buyer-site-visit | Buyer | waiting | Sees Requested and waits for Support | my-visits | scheduled or ask-change or cancelled |
| buyer-site-visit | Buyer | scheduled | Sees Scheduled with date, time, meeting point and coordinator | my-visits | ask-change or result or cancelled |
| buyer-site-visit | Buyer | ask-change | Asks to reschedule or cancel; visit stays unchanged until Support calls | my-visits | change-open |
| buyer-site-visit | Buyer | change-open | Sees the open request and waits for the call | my-visits | scheduled or waiting or cancelled |
| buyer-site-visit | Buyer | cancelled | Support records cancellation | my-visits | end: Visit shows Cancelled |
| buyer-site-visit | Buyer | result | Returns after the visit and reads the outcome | my-visits | end: Outcome shown; no internal notes |
| support-coordinates-visit | Support | queue | Filters visits by status and flag (unassigned, outcome overdue, listing not live) | site-visits-list | readiness |
| support-coordinates-visit | Support | readiness | Records readiness: location clear, host agreed, coordinator available | site-visit-details | pending or schedule or cancel |
| support-coordinates-visit | Support | pending | Visit is pending readiness; missing items listed | site-visit-details | readiness or cancel |
| support-coordinates-visit | Support | schedule | Confirms buyer and host, meeting point, coordinator; schedules | site-visit-details | blocked or scheduled |
| support-coordinates-visit | Support | blocked | Refused: not live, coordinator ineligible or clashing (override with reason), missing confirmation | site-visit-details | readiness or schedule or cancel |
| support-coordinates-visit | Support | scheduled | Handles change requests, logs reminders, reassigns coordinator | site-visit-details | outcome or cancel |
| support-coordinates-visit | Support | outcome | Records completed, no-show, failed or rescheduled with next action | record-a-visit-outcome | closed or new-visit |
| support-coordinates-visit | Support | new-visit | Linked new visit opens as Requested | site-visit-details | readiness or cancel |
| support-coordinates-visit | Support | cancel | Cancels with reason and next action | record-a-visit-outcome | end: Visit cancelled |
| support-coordinates-visit | Support | closed | Visit closed | site-visit-details | end: Outcome and next action saved |
| field-agent-visit-and-admin-hold | Field agent, then Admin | mine | Field agent sees only visits they coordinate, buyer name and last 4 digits | site-visits-list | open |
| field-agent-visit-and-admin-hold | Field agent, then Admin | open | Opens the visit at the plot | site-visit-details | outcome or issue |
| field-agent-visit-and-admin-hold | Field agent, then Admin | outcome | Records completed, no-show or failed (not before visit time) | record-a-visit-outcome | issue or done |
| field-agent-visit-and-admin-hold | Field agent, then Admin | issue | Flags property mismatch, serious complaint or operational problem | site-visit-details | done or admin-review |
| field-agent-visit-and-admin-hold | Field agent, then Admin | admin-review | Admin reads the issue and decides hold or no hold with a reason | site-visit-details | held or no-hold or retry |
| field-agent-visit-and-admin-hold | Field agent, then Admin | retry | Hold could not be applied; Admin retries | site-visit-details | admin-review |
| field-agent-visit-and-admin-hold | Field agent, then Admin | held | Hold applied through verification | site-visit-details | end: Listing held; other visits flagged |
| field-agent-visit-and-admin-hold | Field agent, then Admin | no-hold | Records no hold | site-visit-details | end: Listing stays live, reason saved |
| field-agent-visit-and-admin-hold | Field agent, then Admin | done | Visit record saved | site-visit-details | end: Outcome recorded |
| report-a-listing | Signed-in buyer or family member (reporter) | see | Opens a broker-shared link or the property page and presses Report | shared-link-opened | login or form or leave |
| report-a-listing | Signed-in buyer or family member (reporter) | login | Guest signs in, then returns to the report | phone-number | form or leave |
| report-a-listing | Signed-in buyer or family member (reporter) | form | Picks one of six issue types, adds optional details | property-page | sent or limit or leave |
| report-a-listing | Signed-in buyer or family member (reporter) | limit | Already sent 5 today | property-page | end: Refused until tomorrow |
| report-a-listing | Signed-in buyer or family member (reporter) | leave | Decides not to report | property-page | end: Nothing saved |
| report-a-listing | Signed-in buyer or family member (reporter) | sent | Sees a confirmation only; no tracking screen | property-page | told |
| report-a-listing | Signed-in buyer or family member (reporter) | told | Comes back when told the outcome | notifications | end: Outcome received; identity never shown to owner or broker |
| handle-a-complaint | Support, Admin, Leadership | queue | Works the queue by priority, SLA and flags; or logs a caller complaint | complaints-list | take |
| handle-a-complaint | Support, Admin, Leadership | take | Takes or assigns the ticket; own-record tickets refused | complaint-details | investigate or merge |
| handle-a-complaint | Support, Admin, Leadership | merge | Merges a duplicate into another open ticket | complaint-details | end: Merged; all complainants kept |
| handle-a-complaint | Support, Admin, Leadership | investigate | Reads linked records, links missing ones, links approved articles | complaint-details | decide or escalate |
| handle-a-complaint | Support, Admin, Leadership | escalate | Escalates to Leadership | complaint-details | decide or investigate |
| handle-a-complaint | Support, Admin, Leadership | decide | Saves resolve, reject, refund or hold with a reason (authority by role) | complaint-details | follow-up or tell |
| handle-a-complaint | Support, Admin, Leadership | follow-up | Waits while refund case or dispute is open; close blocked | complaint-details | tell |
| handle-a-complaint | Support, Admin, Leadership | tell | Sends approved outcome message or logs a phone contact or failed attempts | complaint-details | close or tell |
| handle-a-complaint | Support, Admin, Leadership | close | Closes; refused until every complainant is told | complaint-details | closed or reopen or run-book |
| handle-a-complaint | Support, Admin, Leadership | reopen | Reopens with a reason; new SLA dates | complaint-details | investigate |
| handle-a-complaint | Support, Admin, Leadership | run-book | Owner writes a run book; another Admin approves | support-articles-and-run-books | closed |
| handle-a-complaint | Support, Admin, Leadership | closed | Ticket closed | complaints-list | end: Complainants told; history kept |
| admin-refers-to-partner | Admin | list | Opens the panel and referrals with flags | partner-referrals-list | add-partner or new |
| admin-refers-to-partner | Admin | add-partner | Adds a partner, records review and data agreement; a second Admin approves | partner-details | new or waiting-review |
| admin-refers-to-partner | Admin | waiting-review | Approval or agreement pending | partner-details | end: Partner not selectable |
| admin-refers-to-partner | Admin | new | Records approved need: type, registered customer, reason | new-referral | refused or select |
| admin-refers-to-partner | Admin | refused | Type switched off (finance), guest customer, or already open | new-referral | end: No referral |
| admin-refers-to-partner | Admin | select | Picks an eligible reviewed partner | referral-details | ask or no-partner |
| admin-refers-to-partner | Admin | no-partner | No eligible partner | referral-details | end: Need stays open |
| admin-refers-to-partner | Admin | ask | Previews exact details and sends the consent request | referral-details | wait |
| admin-refers-to-partner | Admin | wait | Waits for the customer | referral-details | handoff or declined |
| admin-refers-to-partner | Admin | declined | Customer declines | referral-details | end: Closed; nothing shared |
| admin-refers-to-partner | Admin | handoff | Hands off by secure link or recorded phone call after re-checks | referral-details | progress or stop or ask |
| admin-refers-to-partner | Admin | progress | Marks partner in contact; later closes with outcome | referral-details | done or stop |
| admin-refers-to-partner | Admin | stop | Stops over-sharing or misuse, opens incident, suspends partner | partner-incident | stopped |
| admin-refers-to-partner | Admin | stopped | Link revoked, partner asked to delete | partner-incident | end: Incident recorded |
| admin-refers-to-partner | Admin | done | Closes with outcome | referral-details | end: Referral closed |
| customer-consent | Buyer or owner | told | Gets the consent request | notifications | see |
| customer-consent | Buyer or owner | see | Sees partner, reason, exact values, no documents, how long | customer-consent | agree or decline or later or changed |
| customer-consent | Buyer or owner | later | Not now; returns later | notifications | see or expired |
| customer-consent | Buyer or owner | expired | Request or consent lapsed | customer-consent | end: New request needed |
| customer-consent | Buyer or owner | changed | Details changed since the request; asked again | customer-consent | see |
| customer-consent | Buyer or owner | decline | Declines | customer-consent | end: Nothing shared |
| customer-consent | Buyer or owner | agree | Agrees | customer-consent | shared or withdraw |
| customer-consent | Buyer or owner | shared | Partner receives the minimum details | customer-consent | withdraw or fine |
| customer-consent | Buyer or owner | withdraw | Withdraws consent | customer-consent | end: Link revoked, referral closed |
| customer-consent | Buyer or owner | fine | Lets the referral run | customer-consent | end: Partner contacts the customer |
| partner-opens-details | Partner (no account) | link | Opens the secure link from email or message | partner-handoff | code or dead |
| partner-opens-details | Partner (no account) | code | Enters the code sent to the contact on file | partner-handoff | view or locked or dead |
| partner-opens-details | Partner (no account) | locked | Too many wrong codes | partner-handoff | end: Locked for a time; Admin can resend |
| partner-opens-details | Partner (no account) | dead | Expired, revoked, suspended or view limit reached | partner-handoff | end: Nothing shown |
| partner-opens-details | Partner (no account) | view | Sees only the agreed details and acknowledges | partner-handoff | ack |
| partner-opens-details | Partner (no account) | ack | Acknowledges receipt | partner-handoff | end: Receipt logged |
| owner-requests-monitoring | Landowner asking for monitoring | open | Opens land monitoring, picks the land, reads scope and the no-protection note | my-land-monitoring | accept or later |
| owner-requests-monitoring | Landowner asking for monitoring | later | Decides not now and leaves without accepting | my-land-monitoring | end: No request made; can come back |
| owner-requests-monitoring | Landowner asking for monitoring | accept | Accepts scope and limitations and sends the request | my-land-monitoring | area or exists |
| owner-requests-monitoring | Landowner asking for monitoring | exists | Asks again for land that already has an open plan | my-land-monitoring | end: Existing plan and its status shown |
| owner-requests-monitoring | Landowner asking for monitoring | area | Gets the result of the area check | my-land-monitoring | unserved or waiting |
| owner-requests-monitoring | Landowner asking for monitoring | unserved | Is told monitoring is not available in the area yet | my-land-monitoring | end: Interest noted |
| owner-requests-monitoring | Landowner asking for monitoring | waiting | Sees plain status and what is needed from them | my-land-monitoring | proof or active or pay |
| owner-requests-monitoring | Landowner asking for monitoring | proof | Uploads sale deed or mutation record when asked | my-land-monitoring | waiting |
| owner-requests-monitoring | Landowner asking for monitoring | pay | Pays for the plan; a failed payment keeps it pending | my-payment | waiting |
| owner-requests-monitoring | Landowner asking for monitoring | active | Sees plan active, any limitation note and upcoming visits | my-land-monitoring | end: Monitoring running |
| landowner-without-listing | Landowner or past buyer whose land was never listed | open | Finds no land to pick and asks Support to set it up | my-land-monitoring | create |
| landowner-without-listing | Landowner or past buyer whose land was never listed | create | Support creates a private record and a plan after a call | monitoring-plans-list | decide |
| landowner-without-listing | Landowner or past buyer whose land was never listed | decide | Admin asks for proof, verifies, or accepts limited monitoring with a reason | monitoring-plan-details | proof or set or stop |
| landowner-without-listing | Landowner or past buyer whose land was never listed | proof | Owner uploads proof | my-land-monitoring | decide |
| landowner-without-listing | Landowner or past buyer whose land was never listed | stop | Ownership is not shown and the owner does not continue | monitoring-plan-details | end: Plan stays authority pending |
| landowner-without-listing | Landowner or past buyer whose land was never listed | set | Owner sees status and any limitation | my-land-monitoring | end: Plan waits for activation |
| staff-activate-plan | Support or Admin setting up a plan | list | Opens plans and picks one pending setup | monitoring-plans-list | detail |
| staff-activate-plan | Support or Admin setting up a plan | detail | Selects approved plan, records ownership, assigns ops owner, confirms capacity | monitoring-plan-details | activate |
| staff-activate-plan | Support or Admin setting up a plan | activate | Presses Activate | monitoring-plan-details | blocked or walk or running |
| staff-activate-plan | Support or Admin setting up a plan | blocked | Sees the list of what is missing (ownership, scope, payment, owner, capacity, area) | monitoring-plan-details | detail or wait |
| staff-activate-plan | Support or Admin setting up a plan | wait | No field capacity or payment yet; leaves it pending | monitoring-plans-list | end: Plan stays pending, revisited later |
| staff-activate-plan | Support or Admin setting up a plan | walk | Boundary unclear: assigns a setup walk or records limited monitoring with a note | admin-monitoring-tasks | detail |
| staff-activate-plan | Support or Admin setting up a plan | running | Sees the visit schedule created and assigns agents | admin-monitoring-tasks | end: Plan active |
| field-agent-visit | Field agent | tasks | Sees own tasks with due date and delayed flag | my-field-tasks | task |
| field-agent-visit | Field agent | task | Records date, location, status flags, notes and photos (site check: matches, crosses or inconclusive) | do-a-field-task | draft or send or novisit |
| field-agent-visit | Field agent | novisit | Marks not visited or access issue with a note | do-a-field-task | send |
| field-agent-visit | Field agent | draft | Connection drops; keeps the draft and retries | do-a-field-task | task |
| field-agent-visit | Field agent | send | Sends the report once | do-a-field-task | rework or done |
| field-agent-visit | Field agent | rework | Report rejected with a reason; task is back for rework | my-field-tasks | task |
| field-agent-visit | Field agent | done | Sees the task as submitted | my-field-tasks | end: Waits for Admin review |
| admin-review-report | Admin reviewer | queue | Opens pending reports, oldest first | field-reports-and-alerts | review |
| admin-review-report | Admin reviewer | review | Looks at photos, location check and notes | review-a-monitoring-report | approve or reject or held or access |
| admin-review-report | Admin reviewer | held | Approval refused because the alert is still open | review-a-monitoring-report | alert |
| admin-review-report | Admin reviewer | alert | Decides the alert first (confirm or dismiss) | review-an-encroachment-alert | review or pending |
| admin-review-report | Admin reviewer | pending | Site check not back yet; leaves report waiting | field-reports-and-alerts | end: Report stays pending |
| admin-review-report | Admin reviewer | reject | Rejects with a reason | review-a-monitoring-report | end: Task returns for rework; owner sees nothing |
| admin-review-report | Admin reviewer | access | Escalates a blocked road or locked gate with a reason | review-a-monitoring-report | ticket |
| admin-review-report | Admin reviewer | ticket | Support follows up the complaint and calls the owner | complaint-details | end: Access issue tracked |
| admin-review-report | Admin reviewer | approve | Writes owner summary; promise or legal words are refused; approves | review-a-monitoring-report | end: Owner notified of report |
| encroachment-alert | Admin handling a suspected encroachment | list | Opens the urgent pending alert | admin-monitoring-alerts | look |
| encroachment-alert | Admin handling a suspected encroachment | look | Dismisses with a reason, or suspects it and sends a site check | review-an-encroachment-alert | dismiss or assign |
| encroachment-alert | Admin handling a suspected encroachment | dismiss | Dismisses | review-an-encroachment-alert | end: Owner never sees it |
| encroachment-alert | Admin handling a suspected encroachment | assign | Assigns a different agent to the site check | admin-monitoring-tasks | check |
| encroachment-alert | Admin handling a suspected encroachment | check | Agent reports matches, crosses or inconclusive | do-a-field-task | decide |
| encroachment-alert | Admin handling a suspected encroachment | decide | Reads reviewed site check | review-an-encroachment-alert | assign or dismiss or confirm |
| encroachment-alert | Admin handling a suspected encroachment | confirm | Confirms with a reason (only after a crosses result) | review-an-encroachment-alert | ticket |
| encroachment-alert | Admin handling a suspected encroachment | ticket | Critical complaint opened; Support calls the owner, logging if unreachable | complaint-details | owner |
| encroachment-alert | Admin handling a suspected encroachment | owner | Owner sees the fixed confirmed-alert message | my-land-monitoring | end: Owner informed |
| owner-reads-and-rechecks | Landowner coming back for updates | open | Returns and sees status, upcoming or delayed visits and approved reports | my-land-monitoring | report or none or recheck |
| owner-reads-and-rechecks | Landowner coming back for updates | none | No approved report yet | my-land-monitoring | end: Waits |
| owner-reads-and-rechecks | Landowner coming back for updates | report | Reads summary and photos with the scope note | field-report | recheck or done |
| owner-reads-and-rechecks | Landowner coming back for updates | done | Closes the report | field-report | end: Informed |
| owner-reads-and-rechecks | Landowner coming back for updates | recheck | Asks for a recheck; a second open one is refused | my-land-monitoring | end: Recheck task created for the team |

## Components

| Component | What it does | Used on |
|---|---|---|
| PageHeader | title, back arrow, language choice where the page asks for it, and the one main action | 253 pages |
| Notice | one message in a colour for information, success, warning or refusal, with its reason | 47 pages |
| StepQuestion | one question on a full screen: choices to tap or a few fields, checked before going on | 30 pages |
| OtpCheck | six-digit code with timer, resend, call instead, wrong tries and the 15-minute lock | 8 pages |
| ResultMessage | how a step ended: icon, plain words, what happens next and where to go | 21 pages |
| BrandSplash | logo and name on the first open | 2 pages |
| ListingFilters | place, price and size choices, with errors for values that cannot be | 3 pages |
| ListingCards | land as photo cards: price as the owner chose, size, place, labels, save | 8 pages |
| ListingDeck | land one card at a time, swipe to save or skip | 1 pages |
| VideoFeed | published clips one above the other, with title, language, source and date | 1 pages |
| PhotoGallery | photos of a record, opened large | 6 pages |
| ListingFacts | price, size, verified, completeness and boundary labels of one plot, place in words with nearest town | 4 pages |
| PlotMap | map of plots or of one plot, with its boundary drawn as its confidence allows and a legend | 9 pages |
| PinPicker | sets the place of a plot on the map | 3 pages |
| PhotoPlan | the photos a listing needs, with one place for each | 4 pages |
| TrustContentList | trust videos and articles with source and date, opened in a player | 2 pages |
| DocumentList | papers of a plot with status only, and which can be asked for | 5 pages |
| DocumentViewer | one paper to read only, with the buyer's watermark and time left | 1 pages |
| RequestSheet | buyer actions on a plot: call back, visit, documents, financing, booking; with consent | 2 pages |
| ReportSheet | report a problem with a plot or a shared link | 2 pages |
| ShareSheet | share a plot by link or card with public details only, and record it | 2 pages |
| PriceBox | fee, what is included, terms, pay, and success, failure or waiting | 2 pages |
| AgreedPrice | records the price agreed offline, and lets the buyer dispute it | 3 pages |
| StatusSteps | where a record stands in its steps, in plain words | 68 pages |
| RecordDetail | all fields of one record that this role may see, and its related records | 65 pages |
| RecordActions | the steps allowed now for this role, each with the reason or data it needs | 71 pages |
| RecordHistory | who changed what and when on one record | 62 pages |
| EntityForm | creates or changes one record, checked against its rules | 25 pages |
| EntityTable | rows of any entity: cards on the phone, table on wide screens, with search, flags and filters | 91 pages |
| TabBar | switches between the lists of one desk | 74 pages |
| StatCards | counts that open the list behind them | 67 pages |
| DeskTiles | the desks a person may open, with what is waiting | 3 pages |
| DemandTrend | three counts, weekly trend and the band against similar land, never a buyer | 2 pages |
| NotificationList | notices with a link to the record they are about | 2 pages |
| ProfileMenu | name, language, journeys, number, log out and delete account | 1 pages |
| AccessMatrix | which role may do what | 1 pages |
| AiSuggestions | AI hints with label, confidence and sources, to confirm, correct or dismiss | 3 pages |
| ReviewChecklist | papers, boundary, overlap, mismatch, risk and past decisions of a plot side by side | 1 pages |
| MatchList | up to ten plots that fit a buyer, each can be marked as relevant | 1 pages |
| ConsentDetails | exactly what is shared, with whom, why and until when, to allow, decline or withdraw | 2 pages |
| AskAnything | search in plain words that only finds and never changes | 1 pages |
| SwitchAccount | choose which journey to continue in | 1 pages |
| DevicePreview | the same desk as seen on phone and desktop | 1 pages |
| Button | the button in all its kinds | inside other components |
| Field | label, input, help and error | inside other components |
| Badge | a short status in its colour | inside other components |
| Icon | icons by name | inside other components |
| Modal | sheet from the bottom on the phone, window on wide screens | inside other components |
| Loader | busy sign and skeletons | inside other components |
| EmptyState | says why a list is empty and what to do | inside other components |
| Card | a surface that groups things | inside other components |
| ChoiceList | choices to tap | inside other components |
| DateTimeChoice | day and time to tap | inside other components |
| LanguageChoice | English, Hindi and Odia | inside other components |
| BottomBar | the phone's main tabs | inside other components |
| SideMenu | the menu on wide screens, with log out | inside other components |

## Layouts

| Layout | Slots | Used on |
|---|---|---|
| StepLayout | top, main, bottom | 54 pages |
| BrowseLayout | header, filters, main | 5 pages |
| DetailLayout | header, main, side, bottom | 92 pages |
| DeskLayout | header, stats, tabs, main | 102 pages |
| MapLayout | header, map, panel | 2 pages |
| FeedLayout | main | 1 pages |

## Entities (ERD)

```mermaid
erDiagram
  accessIncident {
    field id
    field incidentType
    field status
    field description
    field auditEventIds
    field actionsTaken
    field openedBy
    field closedBy
    field createdAt
    field updatedAt
  }
  account ||--o{ accessIncident : openedBy
  account ||--o{ accessIncident : closedBy
  account {
    field id
    field name
    field mobile
    field language
    field email
    field journeys
    field signInMethods
    field sellIntent
    field status
    field nameLocked
    field termsVersion
    field deletionRequestedAt
    field assistedBy
    field suspendedReason
    field recoveryReason
    field createdAt
    field phoneChangedAt
    field recoveryRequestedAt
    field recoveryNewMobile
    field lastActiveAt
  }
  employee ||--o{ account : assistedBy
  aiAssistAuditLog {
    field id
    field action
    field targetType
    field targetId
    field actorId
    field actorType
    field metadata
    field createdAt
  }
  employee ||--o{ aiAssistAuditLog : actorId
  aiDecisionLink {
    field id
    field decisionType
    field decisionId
    field suggestionId
    field deciderId
    field viewedByDecider
    field actionsSnapshot
    field linkedAt
  }
  verificationDecision ||--o{ aiDecisionLink : decisionId
  aiSuggestion ||--o{ aiDecisionLink : suggestionId
  account ||--o{ aiDecisionLink : deciderId
  aiGuardrail {
    field id
    field surface
    field suggestionType
    field version
    field status
    field requiresMultiSource
    field minSignals
    field inputAllowlist
    field draftedBy
    field approvedBy
    field disabledReason
    field requiredSourceFamilies
    field modelRef
    field promptTemplateVersion
    field rateLimits
    field approvedAt
    field disabledBy
    field disabledAt
    field createdAt
  }
  employee ||--o{ aiGuardrail : draftedBy
  employee ||--o{ aiGuardrail : approvedBy
  account ||--o{ aiGuardrail : disabledBy
  aiIncident {
    field id
    field type
    field source
    field suggestionId
    field decisionType
    field decisionId
    field description
    field reportedBy
    field status
    field reviewedBy
    field resolutionNote
    field createdAt
  }
  aiSuggestion ||--o{ aiIncident : suggestionId
  verificationDecision ||--o{ aiIncident : decisionId
  employee ||--o{ aiIncident : reportedBy
  account ||--o{ aiIncident : reviewedBy
  aiSignal {
    field id
    field suggestionId
    field sourceId
    field sourceFamily
    field sourceKind
    field verdict
    field evidence
  }
  aiSuggestion ||--o{ aiSignal : suggestionId
  aiSuggestion {
    field id
    field surface
    field subjectType
    field subjectId
    field listingId
    field suggestionType
    field state
    field content
    field distinctSourceFamilies
    field minSignals
    field reviewerAction
    field correctedValue
    field reviewerNote
    field requestedBy
    field createdAt
    field subjectVersionHash
    field stateReason
    field minSignalsSnapshot
    field guardrailConfigId
    field modelRef
    field modelVersion
    field promptTemplateVersion
    field inputRefs
    field inputHash
    field requestedVia
    field completedAt
  }
  listing ||--o{ aiSuggestion : listingId
  aiGuardrail ||--o{ aiSuggestion : guardrailConfigId
  aiSuggestionAction {
    field id
    field suggestionId
    field itemKey
    field action
    field correctedValue
    field reasonCode
    field note
    field patternKey
    field actorId
    field createdAt
  }
  aiSuggestion ||--o{ aiSuggestionAction : suggestionId
  account ||--o{ aiSuggestionAction : actorId
  aiSuggestionView {
    field id
    field suggestionId
    field userId
    field firstViewedAt
  }
  aiSuggestion ||--o{ aiSuggestionView : suggestionId
  account ||--o{ aiSuggestionView : userId
  aiSuppression {
    field id
    field scope
    field suggestionId
    field surface
    field suggestionType
    field reason
    field incidentId
    field createdBy
    field createdAt
    field liftedBy
    field liftedAt
  }
  aiSuggestion ||--o{ aiSuppression : suggestionId
  accessIncident ||--o{ aiSuppression : incidentId
  account ||--o{ aiSuppression : createdBy
  employee ||--o{ aiSuppression : liftedBy
  analyticsEvent {
    field id
    field type
    field role
    field entityId
    field meta
    field createdAt
  }
  appSetting {
    field id
    field signupsOpen
    field reverifyMonths
    field visitWindowDays
    field visitUnconfirmedFlagHours
    field visitNoOutcomeFlagHours
    field monitoringPlansPerAgent
    field brokerClaimsPerDay
    field staffSessionHours
    field updatedBy
    field updatedAt
  }
  employee ||--o{ appSetting : updatedBy
  attributionAuditLog {
    field id
    field claimId
    field oldStatus
    field newStatus
    field reasonCategory
    field internalNote
    field adminId
    field timestamp
  }
  attributionClaim ||--o{ attributionAuditLog : claimId
  employee ||--o{ attributionAuditLog : adminId
  attributionClaim {
    field id
    field brokerId
    field type
    field status
    field propertyIdentifier
    field ownerMobile
    field buyerName
    field buyerMobile
    field listingId
    field sourceDescription
    field isPayoutEligible
    field duplicateOfClaimId
    field adminReason
    field submittedAt
  }
  broker ||--o{ attributionClaim : brokerId
  listing ||--o{ attributionClaim : listingId
  attributionClaim ||--o{ attributionClaim : duplicateOfClaimId
  attributionDispute {
    field id
    field claimIds
    field listingId
    field status
    field triggerType
    field createdByAdminId
    field outcome
    field winningClaimId
    field decisionCategory
    field decisionReason
    field decidedBy
    field previousStatus
    field appealCount
    field appealReason
    field appealedByBrokerId
    field resolvedAt
    field createdAt
  }
  listing ||--o{ attributionDispute : listingId
  attributionClaim ||--o{ attributionDispute : claimIds
  attributionClaim ||--o{ attributionDispute : winningClaimId
  employee ||--o{ attributionDispute : decidedBy
  employee ||--o{ attributionDispute : createdByAdminId
  attributionDisputeAuditLog {
    field id
    field disputeId
    field oldStatus
    field newStatus
    field decision
    field winningClaimId
    field reasonCategory
    field evidenceReference
    field internalNote
    field adminId
    field timestamp
  }
  attributionDispute ||--o{ attributionDisputeAuditLog : disputeId
  attributionClaim ||--o{ attributionDisputeAuditLog : winningClaimId
  employee ||--o{ attributionDisputeAuditLog : adminId
  attributionDisputeClaim {
    field id
    field disputeId
    field claimId
    field outcome
  }
  attributionDispute ||--o{ attributionDisputeClaim : disputeId
  attributionClaim ||--o{ attributionDisputeClaim : claimId
  auditExport {
    field id
    field requestedBy
    field filter
    field reason
    field rowCount
    field gcsPath
    field createdAt
  }
  account ||--o{ auditExport : requestedBy
  auditGap {
    field id
    field day
    field module
    field direction
    field expectedCount
    field foundCount
    field status
    field note
    field handledBy
  }
  account ||--o{ auditGap : handledBy
  auditLog {
    field id
    field actorRole
    field actorLabel
    field action
    field targetType
    field targetId
    field fromState
    field toState
    field result
    field detail
    field createdAt
    field occurredAt
    field module
    field sensitivity
    field reasonCode
    field actorId
    field actorType
    field actorRoles
    field authzBasis
    field sessionId
    field requestId
    field networkPrefix
    field targetOwnerId
    field moduleLogType
    field moduleLogId
    field occurrences
    field lastSeenAt
    field backfilled
    field metadata
  }
  employee ||--o{ auditLog : actorId
  auditSeal {
    field id
    field day
    field rowCount
    field sha256
    field gcsPath
    field createdAt
  }
  boundaryGeometry {
    field id
    field listingId
    field confidenceLevel
    field source
    field displayApproved
    field polygon
    field overlapFlag
    field mismatchSeverity
    field documentMapUnclear
    field verifierId
    field verifierNote
    field approvedAt
    field geojsonGcsPath
    field approvedByAdminId
    field mismatchFlag
    field overlapListingIds
    field reviewedBy
    field reviewedAt
  }
  listing ||--o{ boundaryGeometry : listingId
  employee ||--o{ boundaryGeometry : verifierId
  account ||--o{ boundaryGeometry : reviewedBy
  boundaryOverlapFlag {
    field id
    field sourceListingId
    field overlappingListingId
    field reviewed
  }
  listing ||--o{ boundaryOverlapFlag : sourceListingId
  listing ||--o{ boundaryOverlapFlag : overlappingListingId
  broker {
    field id
    field accountId
    field name
    field mobileNumber
    field status
    field previousStatus
    field isVerified
    field isPayoutEligible
    field languages
    field operatingDistrict
    field pincodes
    field responseTimeHours
    field closureRatePercent
    field rating
    field rejectionCount
    field reapplyAllowedAt
    field internalReason
    field createdAt
    field operatingDistricts
    field dueAt
    field extensionReason
    field reasonCategory
    field neededInfo
    field assigneeId
    field mergedIntoBrokerId
  }
  account ||--o{ broker : accountId
  geography ||--o{ broker : operatingDistrict
  employee ||--o{ broker : assigneeId
  broker ||--o{ broker : mergedIntoBrokerId
  brokerKycAuditLog {
    field id
    field brokerId
    field decision
    field reasonCategory
    field internalNote
    field adminId
    field timestamp
  }
  broker ||--o{ brokerKycAuditLog : brokerId
  employee ||--o{ brokerKycAuditLog : adminId
  brokerKycDocument {
    field id
    field brokerId
    field documentType
    field storagePath
  }
  broker ||--o{ brokerKycDocument : brokerId
  brokerShareClickEvent {
    field id
    field listingId
    field brokerRefId
    field resolvedBrokerId
    field clickedAt
  }
  listing ||--o{ brokerShareClickEvent : listingId
  broker ||--o{ brokerShareClickEvent : resolvedBrokerId
  brokerShareEvent {
    field id
    field brokerId
    field listingId
    field channel
    field brokerIsVerifiedAtShare
    field refAttached
    field cardLanguage
    field contactName
    field contactMobile
    field includesBoundary
    field clicks
    field personalMessage
    field messageStatus
    field heldReason
    field createdAt
    field payloadSnapshot
  }
  broker ||--o{ brokerShareEvent : brokerId
  listing ||--o{ brokerShareEvent : listingId
  buyerLead {
    field id
    field buyerAccountId
    field name
    field mobile
    field actionType
    field listingId
    field source
    field budget
    field timeline
    field question
    field consent
    field status
    field intentLevel
    field routedBrokerId
    field triedBrokerIds
    field routingReason
    field brokerRespondBy
    field brokerRespondedAt
    field visitSlotAt
    field outOfArea
    field repeatCount
    field adminNote
    field createdAt
    field mobileHash
    field mobileDisplay
    field updatedAt
    field mobileConfirmed
    field blockReason
    field intentReason
    field intentChangedAt
    field intentChangedBy
  }
  listing ||--o{ buyerLead : listingId
  broker ||--o{ buyerLead : routedBrokerId
  account ||--o{ buyerLead : buyerAccountId
  employee ||--o{ buyerLead : intentChangedBy
  buyerLeadRoutingEvent {
    field id
    field leadId
    field actionType
    field routingTarget
    field publishedAt
    field acknowledgedAt
  }
  buyerLead ||--o{ buyerLeadRoutingEvent : leadId
  buyerRequirement {
    field id
    field leadId
    field preferredDistrict
    field preferredTaluk
    field additionalDistricts
    field budgetMin
    field budgetMax
    field landPurpose
    field landSizeMinAcres
    field landSizeMaxAcres
    field timeline
    field familyDecisionStatus
    field financingNeeded
    field matchedListingIds
  }
  buyerLead ||--o{ buyerRequirement : leadId
  geography ||--o{ buyerRequirement : preferredDistrict
  geography ||--o{ buyerRequirement : preferredTaluk
  geography ||--o{ buyerRequirement : additionalDistricts
  listing ||--o{ buyerRequirement : matchedListingIds
  buyerShareClickEvent {
    field id
    field listingId
    field sessionId
    field clickedAt
  }
  listing ||--o{ buyerShareClickEvent : listingId
  buyerShareEvent {
    field id
    field listingId
    field sessionId
    field isGuest
    field listingStatusAtShare
    field createdAt
  }
  listing ||--o{ buyerShareEvent : listingId
  commissionPayout {
    field id
    field brokerId
    field dealId
    field claimId
    field ruleId
    field saleValueInr
    field amountInr
    field status
    field claimValid
    field brokerVerified
    field financeNote
    field paymentReference
    field approvedBy
    field paidAt
  }
  broker ||--o{ commissionPayout : brokerId
  deal ||--o{ commissionPayout : dealId
  attributionClaim ||--o{ commissionPayout : claimId
  commissionRule ||--o{ commissionPayout : ruleId
  employee ||--o{ commissionPayout : approvedBy
  commissionRule {
    field id
    field name
    field scope
    field scopeValue
    field percentOfSale
    field capInr
    field status
    field termsVetted
    field createdBy
    field approvedBy
    field effectiveFrom
  }
  employee ||--o{ commissionRule : createdBy
  employee ||--o{ commissionRule : approvedBy
  complaint {
    field id
    field ticketNo
    field complaintType
    field reportReason
    field source
    field listingId
    field complainantAccountId
    field priority
    field status
    field ownerId
    field description
    field decisionAction
    field decisionReason
    field communicationComplete
    field linkedVisitId
    field linkedOrderId
    field linkedClaimId
    field firstResponseDueAt
    field resolutionDueAt
    field closureOutcome
    field closureReason
    field reportCount
    field reopenedCount
    field createdAt
    field typeId
    field sourceEventId
    field assignedAt
    field firstRespondedAt
    field closedBy
    field closedAt
    field mergedIntoId
    field holdReviewPending
    field shareRef
    field updatedAt
    field mergedIntoComplaintId
  }
  listing ||--o{ complaint : listingId
  account ||--o{ complaint : complainantAccountId
  siteVisit ||--o{ complaint : linkedVisitId
  paidServiceOrder ||--o{ complaint : linkedOrderId
  attributionClaim ||--o{ complaint : linkedClaimId
  employee ||--o{ complaint : ownerId
  account ||--o{ complaint : closedBy
  complaint ||--o{ complaint : mergedIntoId
  complaint ||--o{ complaint : mergedIntoComplaintId
  complaintType ||--o{ complaint : typeId
  complaintAuditLog {
    field id
    field complaintId
    field action
    field oldStatus
    field newStatus
    field actorId
    field actorType
    field reason
    field metadata
    field createdAt
  }
  complaint ||--o{ complaintAuditLog : complaintId
  employee ||--o{ complaintAuditLog : actorId
  complaintContact {
    field id
    field complaintId
    field partyId
    field kind
    field channel
    field templateId
    field note
    field byUserId
    field createdAt
  }
  complaint ||--o{ complaintContact : complaintId
  complaintParty ||--o{ complaintContact : partyId
  outcomeTemplate ||--o{ complaintContact : templateId
  account ||--o{ complaintContact : byUserId
  complaintDecision {
    field id
    field complaintId
    field action
    field reason
    field evidenceNote
    field holdOutcome
    field provisional
    field decidedBy
    field decidedRole
    field verificationDecisionId
    field refundId
    field decidedAt
  }
  complaint ||--o{ complaintDecision : complaintId
  account ||--o{ complaintDecision : decidedBy
  verificationDecision ||--o{ complaintDecision : verificationDecisionId
  refundCase ||--o{ complaintDecision : refundId
  complaintKnowledgeLink {
    field id
    field complaintId
    field articleId
    field linkedBy
    field linkedAt
  }
  complaint ||--o{ complaintKnowledgeLink : complaintId
  knowledgeArticle ||--o{ complaintKnowledgeLink : articleId
  account ||--o{ complaintKnowledgeLink : linkedBy
  complaintLink {
    field id
    field complaintId
    field recordType
    field recordId
    field source
    field linkedBy
    field linkedAt
  }
  complaint ||--o{ complaintLink : complaintId
  employee ||--o{ complaintLink : linkedBy
  complaintNote {
    field id
    field complaintId
    field body
    field authorId
    field createdAt
  }
  complaint ||--o{ complaintNote : complaintId
  employee ||--o{ complaintNote : authorId
  complaintOutbox {
    field id
    field eventType
    field payload
    field createdAt
    field publishedAt
    field attempts
  }
  complaintParty {
    field id
    field complaintId
    field role
    field userId
    field contactName
    field contactMobileHash
    field contactMobileDisplay
    field isListingParty
    field conductFlag
    field conductNote
    field communicationStatus
    field outcomeCommunicatedAt
    field createdAt
  }
  complaint ||--o{ complaintParty : complaintId
  account ||--o{ complaintParty : userId
  complaintType {
    field id
    field typeKey
    field label
    field defaultPriority
    field route
    field reporterSelectable
    field triggersHoldReview
    field needsLinkType
    field active
  }
  completionItem {
    field id
    field key
    field label
    field points
    field active
  }
  deal {
    field id
    field attributionClaimId
    field brokerId
    field listingId
    field stage
    field previousStage
    field status
    field commissionStatus
    field blockerCategory
    field internalNotes
    field updatedAt
    field lastUpdatedByAdminId
  }
  attributionClaim ||--o{ deal : attributionClaimId
  broker ||--o{ deal : brokerId
  listing ||--o{ deal : listingId
  dealAuditLog {
    field id
    field dealId
    field fieldChanged
    field oldValue
    field newValue
    field reasonForChange
    field adminId
    field timestamp
  }
  deal ||--o{ dealAuditLog : dealId
  employee ||--o{ dealAuditLog : adminId
  demandSnapshot {
    field id
    field listingId
    field visitCountTotal
    field shortlistCountTotal
    field qualifiedLeadCountTotal
    field visitRequestCountTotal
    field visitCount7d
    field shortlistCount7d
    field qualifiedLeadCount7d
    field visitRequestCount7d
    field interestCountPrev7d
    field lastRefreshedAt
    field nudgeDismissed
  }
  listing ||--o{ demandSnapshot : listingId
  documentAccessAuditLog {
    field id
    field requestId
    field oldStatus
    field newStatus
    field actorId
    field actorType
    field reason
    field timestamp
  }
  documentAccessRequest ||--o{ documentAccessAuditLog : requestId
  employee ||--o{ documentAccessAuditLog : actorId
  documentAccessRequest {
    field id
    field docId
    field listingId
    field buyerId
    field status
    field paidServiceOrderId
    field watermarkRef
    field adminReason
    field requestedAt
    field decidedAt
    field expiresAt
    field paymentStatus
    field createdAt
    field approvedAt
    field rejectionReasonCategory
  }
  listingDocument ||--o{ documentAccessRequest : docId
  listing ||--o{ documentAccessRequest : listingId
  account ||--o{ documentAccessRequest : buyerId
  paidServiceOrder ||--o{ documentAccessRequest : paidServiceOrderId
  documentAuditLog {
    field id
    field eventType
    field docId
    field listingId
    field actorId
    field actorRole
    field fromPermission
    field toPermission
    field buyerId
    field adminReason
    field timestamp
  }
  listingDocument ||--o{ documentAuditLog : docId
  listing ||--o{ documentAuditLog : listingId
  employee ||--o{ documentAuditLog : actorId
  account ||--o{ documentAuditLog : buyerId
  documentDeliveryEvent {
    field id
    field requestId
    field documentId
    field buyerId
    field watermarkFilePath
    field signedUrlExpiresAt
    field deliveredAt
  }
  documentAccessRequest ||--o{ documentDeliveryEvent : requestId
  listingDocument ||--o{ documentDeliveryEvent : documentId
  account ||--o{ documentDeliveryEvent : buyerId
  documentSharingRule {
    field id
    field documentType
    field shareable
    field requiresAdminReview
    field accessDays
    field changeReason
    field updatedBy
    field referralType
    field version
    field allowedFields
    field manualHandoffAllowed
    field status
    field draftedBy
    field approvedBy
    field approvedAt
  }
  employee ||--o{ documentSharingRule : updatedBy
  account ||--o{ documentSharingRule : draftedBy
  account ||--o{ documentSharingRule : approvedBy
  documentSummary {
    field id
    field listingId
  }
  listing ||--o{ documentSummary : listingId
  employee {
    field id
    field name
    field companyEmail
    field employeeType
    field mobile
    field role
    field status
    field teamLeadId
    field createdBy
    field approvedBy
    field linkedAccountId
    field company
    field area
    field idProof
    field deactivationReason
    field createdAt
    field userId
    field roleId
    field source
    field grantedBy
    field changeRequestId
    field causedByRef
    field grantedAt
    field expiresAt
    field revokedAt
    field revokedBy
    field revokeReason
    field personalMobile
    field accessEndsAt
  }
  employee ||--o{ employee : teamLeadId
  employee ||--o{ employee : createdBy
  employee ||--o{ employee : approvedBy
  account ||--o{ employee : linkedAccountId
  account ||--o{ employee : userId
  role ||--o{ employee : roleId
  account ||--o{ employee : grantedBy
  permissionChangeRequest ||--o{ employee : changeRequestId
  account ||--o{ employee : revokedBy
  encroachmentAlert {
    field id
    field listingId
    field reviewStatus
    field createdAt
    field subscriptionId
    field sourceReportId
    field urgent
    field siteCheckReportId
    field reviewNote
    field reviewedBy
    field confirmedBy
    field confirmedAt
  }
  listing ||--o{ encroachmentAlert : listingId
  monitoringSubscription ||--o{ encroachmentAlert : subscriptionId
  fieldReport ||--o{ encroachmentAlert : sourceReportId
  fieldReport ||--o{ encroachmentAlert : siteCheckReportId
  account ||--o{ encroachmentAlert : reviewedBy
  account ||--o{ encroachmentAlert : confirmedBy
  fieldCheckTask {
    field id
    field listingId
    field reason
    field status
    field assignedTo
    field outcome
    field note
    field createdAt
    field createdBy
    field priority
  }
  listing ||--o{ fieldCheckTask : listingId
  employee ||--o{ fieldCheckTask : assignedTo
  employee ||--o{ fieldCheckTask : createdBy
  fieldReport {
    field id
    field listingId
    field subscriptionId
    field reportKind
    field reportedBy
    field visitDate
    field statusFlags
    field geoCheck
    field fieldNotes
    field summary
    field adminStatus
    field reviewedBy
    field rejectReason
    field submittedAt
    field mediaRetainUntil
    field boundaryWalkOutcome
    field recheckStatus
    field taskId
    field location
    field locationAccuracyM
    field locationCapturedAt
    field boundaryPoints
    field siteCheckOutcome
    field reviewedAt
    field clientRequestId
  }
  listing ||--o{ fieldReport : listingId
  monitoringSubscription ||--o{ fieldReport : subscriptionId
  employee ||--o{ fieldReport : reportedBy
  employee ||--o{ fieldReport : reviewedBy
  monitoringFieldTask ||--o{ fieldReport : taskId
  documentAccessRequest ||--o{ fieldReport : clientRequestId
  fieldReportPhoto {
    field id
    field reportId
    field gcsPath
    field geoLat
    field geoLng
    field geoAccuracyM
    field capturedAt
    field sha256
    field sizeBytes
    field contentType
    field duplicateOfPhotoId
    field retentionUntil
    field purgedAt
  }
  fieldReport ||--o{ fieldReportPhoto : reportId
  fieldReportPhoto ||--o{ fieldReportPhoto : duplicateOfPhotoId
  financingNeed {
    field id
    field leadId
    field listingId
    field buyerId
    field needSignal
    field budget
    field ownContribution
    field checklistHave
    field handoffCandidate
    field supportNote
    field status
    field createdAt
    field checklist
    field updatedAt
    field propertyPapers
  }
  buyerLead ||--o{ financingNeed : leadId
  listing ||--o{ financingNeed : listingId
  account ||--o{ financingNeed : buyerId
  gateCheckOverride {
    field id
    field gateCheckId
    field gate
    field adminId
    field reason
    field createdAt
  }
  milestoneGateCheck ||--o{ gateCheckOverride : gateCheckId
  employee ||--o{ gateCheckOverride : adminId
  gatewayEvent {
    field id
    field gateway
    field gatewayEventId
    field eventType
    field signatureValid
    field transactionId
    field payload
    field outcome
    field receivedAt
    field processedAt
  }
  paymentTransaction ||--o{ gatewayEvent : transactionId
  geography {
    field id
    field name
    field type
    field parentId
    field normalisedName
    field mapX
    field mapY
    field lat
    field lng
  }
  geography ||--o{ geography : parentId
  handoffAccessLog {
    field id
    field packetId
    field event
    field networkPrefix
    field occurredAt
  }
  handoffPacket ||--o{ handoffAccessLog : packetId
  handoffPacket {
    field id
    field referralId
    field payloadEncrypted
    field payloadHash
    field tokenHash
    field contactId
    field expiresAt
    field maxViews
    field viewCount
    field revokedAt
    field revokedBy
    field payloadPurgedAt
    field createdAt
    field accessCode
    field viewLimit
    field viewsUsed
  }
  partnerReferral ||--o{ handoffPacket : referralId
  partnerContact ||--o{ handoffPacket : contactId
  account ||--o{ handoffPacket : revokedBy
  interestLead {
    field id
    field mobile
    field locationQuery
    field sessionId
    field createdAt
    field mobileHash
  }
  invite {
    field id
    field name
    field mobile
    field journey
    field channel
    field status
    field helperEmployeeId
    field acceptedAccountId
    field expiresAt
    field createdAt
  }
  employee ||--o{ invite : helperEmployeeId
  account ||--o{ invite : acceptedAccountId
  knowledgeArticle {
    field id
    field title
    field category
    field body
    field linkedComplaintIds
    field status
    field draftedBy
    field approvedBy
    field articleKey
    field version
    field attachmentPath
    field approvedAt
  }
  complaint ||--o{ knowledgeArticle : linkedComplaintIds
  employee ||--o{ knowledgeArticle : draftedBy
  employee ||--o{ knowledgeArticle : approvedBy
  kycReview {
    field id
    field sellerId
    field reviewerId
    field decision
    field internalReason
    field sellerReasonCategory
    field aadhaarMaskedReference
    field decidedAt
  }
  seller ||--o{ kycReview : sellerId
  employee ||--o{ kycReview : reviewerId
  landmarkCache {
    field id
    field name
    field type
    field lat
    field lng
  }
  leadFollowUp {
    field id
    field leadId
    field note
    field nextContactAt
    field createdBy
    field createdAt
  }
  buyerLead ||--o{ leadFollowUp : leadId
  employee ||--o{ leadFollowUp : createdBy
  leadListingMatch {
    field id
    field leadId
    field listingId
    field matchedBy
    field matchedAt
  }
  buyerLead ||--o{ leadListingMatch : leadId
  listing ||--o{ leadListingMatch : listingId
  employee ||--o{ leadListingMatch : matchedBy
  listing {
    field id
    field listingId
    field title
    field description
    field status
    field sellerId
    field brokerId
    field submitterRole
    field submittedByUserId
    field source
    field propertyType
    field district
    field taluka
    field village
    field locationText
    field geoLat
    field geoLng
    field landSizeValue
    field landSizeUnit
    field language
    field askingPriceInr
    field priceVisible
    field roadAccess
    field roadType
    field landmark
    field plotRefs
    field declaredDocuments
    field duplicateFlag
    field termsAccepted
    field highRisk
    field isAppeal
    field appealCount
    field appealReason
    field rejectedAt
    field rejectedBy
    field finalRejection
    field appealBlockedReviewer
    field infoRequestCount
    field priceChangesLast30d
    field statusReasonCategory
    field decisionReason
    field secondReviewerId
    field mapX
    field mapY
    field submittedAt
    field verifiedAt
    field createdAt
    field priceMin
    field priceMax
    field mediaAssets
    field boundaryStatus
    field boundaryGeo
    field updatedAt
    field priceMode
    field nearestTownName
    field nearestTownKm
  }
  geography ||--o{ listing : district
  geography ||--o{ listing : taluka
  seller ||--o{ listing : sellerId
  broker ||--o{ listing : brokerId
  employee ||--o{ listing : secondReviewerId
  employee ||--o{ listing : rejectedBy
  account ||--o{ listing : submittedByUserId
  listingDocument {
    field id
    field listingId
    field documentType
    field permission
    field reviewStatus
    field accessControl
    field fileName
    field uploadedByUserId
    field changeReason
    field uploadedAt
    field storagePath
  }
  listing ||--o{ listingDocument : listingId
  account ||--o{ listingDocument : uploadedByUserId
  listingImpressionEvent {
    field id
    field listingId
    field sessionId
    field position
  }
  listing ||--o{ listingImpressionEvent : listingId
  listingMedia {
    field id
    field listingId
    field storagePath
    field mediaType
  }
  listing ||--o{ listingMedia : listingId
  mapInteractionEvent {
    field id
    field eventType
    field listingId
    field sessionId
    field confidenceLabel
    field zoomLevel
    field timestamp
  }
  listing ||--o{ mapInteractionEvent : listingId
  mediaAsset {
    field id
    field listingId
    field mediaType
    field view
    field caption
    field src
    field thumbSrc
    field planX
    field planY
    field capturedAt
    field geoLat
    field geoLng
    field credit
    field reviewStatus
    field rejectReason
    field uploadedAt
    field hasGeoTag
    field reviewedBy
    field reviewedAt
    field rejectionReason
  }
  listing ||--o{ mediaAsset : listingId
  employee ||--o{ mediaAsset : reviewedBy
  milestoneBlocker {
    field id
    field milestoneId
    field type
    field description
    field resolved
    field resolvedAt
    field resolutionNote
  }
  transactionMilestone ||--o{ milestoneBlocker : milestoneId
  milestoneGateCheck {
    field id
    field milestoneId
    field transitionId
    field documentGate
    field disputeGate
    field visitGate
    field paymentGate
    field checkedAt
  }
  transactionMilestone ||--o{ milestoneGateCheck : milestoneId
  milestoneTransitionLog ||--o{ milestoneGateCheck : transitionId
  milestoneTransitionLog {
    field id
    field milestoneId
    field fromStage
    field toStage
    field note
    field nextAction
    field nextActionOwner
    field actorId
    field dropReason
    field createdAt
  }
  transactionMilestone ||--o{ milestoneTransitionLog : milestoneId
  employee ||--o{ milestoneTransitionLog : actorId
  monitoringAuditLog {
    field id
    field subscriptionId
    field targetType
    field targetId
    field action
    field oldStatus
    field newStatus
    field actorId
    field actorType
    field reason
    field metadata
    field createdAt
  }
  monitoringSubscription ||--o{ monitoringAuditLog : subscriptionId
  employee ||--o{ monitoringAuditLog : actorId
  monitoringFieldTask {
    field id
    field subscriptionId
    field listingId
    field kind
    field dueDate
    field assignedTo
    field status
    field requestedByOwner
    field createdAt
    field taskType
    field assigneeId
    field recheckRequestId
    field alertId
    field sameAgentOverrideReason
    field createdBy
    field outcome
  }
  monitoringSubscription ||--o{ monitoringFieldTask : subscriptionId
  listing ||--o{ monitoringFieldTask : listingId
  employee ||--o{ monitoringFieldTask : assignedTo
  account ||--o{ monitoringFieldTask : assigneeId
  documentAccessRequest ||--o{ monitoringFieldTask : recheckRequestId
  employee ||--o{ monitoringFieldTask : createdBy
  encroachmentAlert ||--o{ monitoringFieldTask : alertId
  monitoringInterest {
    field id
    field userId
    field listingId
    field districtId
    field talukaId
    field createdAt
  }
  account ||--o{ monitoringInterest : userId
  listing ||--o{ monitoringInterest : listingId
  geography ||--o{ monitoringInterest : districtId
  geography ||--o{ monitoringInterest : talukaId
  monitoringOutbox {
    field id
    field eventType
    field payload
    field createdAt
    field publishedAt
    field attempts
  }
  monitoringPlan {
    field id
    field planKey
    field version
    field name
    field visitIntervalDays
    field termDays
    field scopeAndLimitations
    field routineMinPhotos
    field packageKey
    field status
    field createdBy
    field approvedBy
    field approvedAt
    field draftedBy
  }
  account ||--o{ monitoringPlan : createdBy
  account ||--o{ monitoringPlan : approvedBy
  employee ||--o{ monitoringPlan : draftedBy
  monitoringServiceArea {
    field id
    field districtId
    field talukaId
    field serviceable
    field effectiveFrom
    field createdBy
  }
  geography ||--o{ monitoringServiceArea : districtId
  account ||--o{ monitoringServiceArea : createdBy
  geography ||--o{ monitoringServiceArea : talukaId
  monitoringSubscription {
    field id
    field listingId
    field ownerUserId
    field source
    field planName
    field visitFrequency
    field status
    field ownershipStatus
    field serviceable
    field limited
    field limitationNote
    field opsOwnerId
    field paidServiceOrderId
    field startDate
    field endedReason
    field createdAt
    field requestedBy
    field planId
    field ownershipReason
    field ownershipDecidedBy
    field capacityConfirmedAt
    field capacityNote
    field scopeAckVersion
    field scopeAckAt
    field activatedBy
    field activatedAt
    field endedAt
    field updatedAt
  }
  listing ||--o{ monitoringSubscription : listingId
  account ||--o{ monitoringSubscription : ownerUserId
  employee ||--o{ monitoringSubscription : opsOwnerId
  paidServiceOrder ||--o{ monitoringSubscription : paidServiceOrderId
  account ||--o{ monitoringSubscription : requestedBy
  account ||--o{ monitoringSubscription : ownershipDecidedBy
  account ||--o{ monitoringSubscription : activatedBy
  monitoringPlan ||--o{ monitoringSubscription : planId
  moreInfoRequest {
    field id
    field listingId
    field status
    field category
    field sellerDescription
    field internalNote
    field unlockedFields
    field sellerResponse
    field raisedByUserId
    field raisedAt
    field resolvedAt
  }
  listing ||--o{ moreInfoRequest : listingId
  employee ||--o{ moreInfoRequest : raisedByUserId
  moreInfoResponse {
    field id
    field requestId
    field sellerId
    field uploadedDocumentIds
    field editedFields
    field submittedAt
  }
  moreInfoRequest ||--o{ moreInfoResponse : requestId
  seller ||--o{ moreInfoResponse : sellerId
  notification {
    field id
    field recipientAccountId
    field recipientRole
    field recipientBrokerId
    field recipientSellerId
    field title
    field body
    field link
    field read
    field createdAt
  }
  account ||--o{ notification : recipientAccountId
  broker ||--o{ notification : recipientBrokerId
  seller ||--o{ notification : recipientSellerId
  notifySubscription {
    field id
    field docId
    field listingId
    field accountId
    field sessionId
    field status
    field createdAt
    field buyerId
    field documentType
    field subscribedAt
  }
  listingDocument ||--o{ notifySubscription : docId
  listing ||--o{ notifySubscription : listingId
  account ||--o{ notifySubscription : accountId
  account ||--o{ notifySubscription : buyerId
  outcomeTemplate {
    field id
    field templateKey
    field outcomeKind
    field language
    field version
    field body
    field status
    field draftedBy
    field approvedBy
    field approvedAt
  }
  account ||--o{ outcomeTemplate : draftedBy
  employee ||--o{ outcomeTemplate : approvedBy
  ownershipProofDocument {
    field id
    field subscriptionId
    field docType
    field gcsPath
    field sha256
    field uploadedBy
    field uploadedAt
  }
  monitoringSubscription ||--o{ ownershipProofDocument : subscriptionId
  account ||--o{ ownershipProofDocument : uploadedBy
  paidServiceOrder {
    field id
    field buyerId
    field serviceType
    field packageName
    field listingId
    field amountInr
    field inclusionsSnapshot
    field status
    field statusBeforeReview
    field paymentBasis
    field termsAccepted
    field waiverReason
    field paidAt
    field deliveredAt
    field createdAt
    field packageId
    field subjectType
    field subjectId
    field amountMinor
    field currency
    field termsVersion
    field termsAcceptedAt
    field pendingDisclosureAccepted
    field waivedBy
    field waivedAt
    field createdVia
    field createdBy
    field expiresAt
    field updatedAt
  }
  account ||--o{ paidServiceOrder : buyerId
  listing ||--o{ paidServiceOrder : listingId
  servicePackage ||--o{ paidServiceOrder : packageId
  account ||--o{ paidServiceOrder : waivedBy
  account ||--o{ paidServiceOrder : createdBy
  partner {
    field id
    field legalName
    field categories
    field districts
    field status
    field agreementRef
    field agreementValidUntil
    field contactName
    field contactMobile
    field suspendedReason
    field createdBy
    field agreementSignedAt
    field reviewedUntil
    field suspendedBy
    field suspendedAt
    field createdAt
  }
  geography ||--o{ partner : districts
  account ||--o{ partner : suspendedBy
  partnerContact {
    field id
    field partnerId
    field name
    field emailEncrypted
    field phoneEncrypted
    field isHandoffContact
    field active
  }
  partner ||--o{ partnerContact : partnerId
  partnerIncident {
    field id
    field partnerId
    field referralId
    field kind
    field description
    field status
    field createdAt
    field incidentType
    field actionsTaken
    field openedBy
    field closedBy
    field updatedAt
  }
  partner ||--o{ partnerIncident : partnerId
  partnerReferral ||--o{ partnerIncident : referralId
  account ||--o{ partnerIncident : openedBy
  account ||--o{ partnerIncident : closedBy
  partnerReferral {
    field id
    field referralNo
    field referralType
    field source
    field customerUserId
    field listingId
    field reason
    field partnerId
    field status
    field consentGiven
    field handoffChannel
    field closureOutcome
    field closureNote
    field createdAt
    field sourceRef
    field needCode
    field needApprovedBy
    field needApprovedAt
    field consentId
    field payloadHash
    field handedOffBy
    field handedOffAt
    field partnerAcknowledgedAt
    field closedBy
    field closedAt
    field createdBy
    field updatedAt
    field stoppedReason
  }
  account ||--o{ partnerReferral : customerUserId
  listing ||--o{ partnerReferral : listingId
  partner ||--o{ partnerReferral : partnerId
  account ||--o{ partnerReferral : needApprovedBy
  account ||--o{ partnerReferral : handedOffBy
  account ||--o{ partnerReferral : closedBy
  account ||--o{ partnerReferral : createdBy
  referralConsent ||--o{ partnerReferral : consentId
  partnerReview {
    field id
    field partnerId
    field categoriesReviewed
    field checklist
    field outcome
    field notes
    field recordedBy
    field approvedBy
    field approvedAt
    field recordedAt
  }
  partner ||--o{ partnerReview : partnerId
  account ||--o{ partnerReview : recordedBy
  account ||--o{ partnerReview : approvedBy
  paymentAuditLog {
    field id
    field targetType
    field targetId
    field action
    field oldStatus
    field newStatus
    field actorId
    field actorType
    field reason
    field metadata
    field createdAt
  }
  employee ||--o{ paymentAuditLog : actorId
  paymentOutbox {
    field id
    field eventType
    field payload
    field createdAt
    field publishedAt
    field attempts
  }
  paymentTransaction {
    field id
    field orderId
    field gatewayRef
    field amountInr
    field status
    field duplicateOf
    field createdAt
    field attemptNo
    field amountMinor
    field currency
    field gateway
    field gatewayOrderId
    field gatewayPaymentId
    field idempotencyKey
    field failureCode
    field flags
    field isDuplicate
    field disputeStatus
    field refundedMinor
    field initiatedAt
    field completedAt
    field lastCheckedAt
  }
  paidServiceOrder ||--o{ paymentTransaction : orderId
  paymentTransaction ||--o{ paymentTransaction : duplicateOf
  permission {
    field id
    field permissionKey
    field module
    field description
    field sensitivity
    field adminLevel
    field scopePolicy
  }
  permissionChangeRequest {
    field id
    field employeeId
    field fromRole
    field toRole
    field reason
    field requestedBy
    field approvedBy
    field status
    field createdAt
    field changeType
    field subjectUserId
    field roleId
    field permissionId
    field tempEndAt
    field isAdminLevel
    field decidedBy
    field decisionReason
    field expiresAt
    field decidedAt
  }
  employee ||--o{ permissionChangeRequest : employeeId
  employee ||--o{ permissionChangeRequest : requestedBy
  employee ||--o{ permissionChangeRequest : approvedBy
  account ||--o{ permissionChangeRequest : subjectUserId
  role ||--o{ permissionChangeRequest : roleId
  account ||--o{ permissionChangeRequest : decidedBy
  permission ||--o{ permissionChangeRequest : permissionId
  persona {
    field id
    field label
    field role
    field email
    field accountId
    field sellerId
    field brokerId
    field employeeId
  }
  account ||--o{ persona : accountId
  seller ||--o{ persona : sellerId
  broker ||--o{ persona : brokerId
  employee ||--o{ persona : employeeId
  recheckRequest {
    field id
    field listingId
    field ownerId
    field note
    field status
    field createdAt
    field updatedAt
  }
  listing ||--o{ recheckRequest : listingId
  account ||--o{ recheckRequest : ownerId
  referralAuditLog {
    field id
    field targetType
    field targetId
    field action
    field oldStatus
    field newStatus
    field actorId
    field actorType
    field reason
    field metadata
    field createdAt
  }
  employee ||--o{ referralAuditLog : actorId
  referralConsent {
    field id
    field referralId
    field customerUserId
    field partnerId
    field referralType
    field shareProfileId
    field fieldsShared
    field payloadHash
    field consentTextVersion
    field language
    field decision
    field method
    field sessionId
    field decidedAt
    field expiresAt
    field withdrawnAt
    field withdrawnBy
  }
  partnerReferral ||--o{ referralConsent : referralId
  account ||--o{ referralConsent : customerUserId
  partner ||--o{ referralConsent : partnerId
  documentSharingRule ||--o{ referralConsent : shareProfileId
  account ||--o{ referralConsent : withdrawnBy
  referralOutbox {
    field id
    field eventType
    field payload
    field createdAt
    field publishedAt
    field attempts
  }
  refundCase {
    field id
    field orderId
    field reason
    field complaintRef
    field amountInr
    field status
    field accessStatus
    field decidedBy
    field decisionReason
    field executedBy
    field failureCode
    field createdAt
    field transactionId
    field source
    field amountMinor
    field requestedBy
    field decidedAt
    field executedAt
    field refundIdempotencyKey
    field gatewayRefundId
    field updatedAt
  }
  paidServiceOrder ||--o{ refundCase : orderId
  complaint ||--o{ refundCase : complaintRef
  employee ||--o{ refundCase : decidedBy
  employee ||--o{ refundCase : executedBy
  paymentTransaction ||--o{ refundCase : transactionId
  employee ||--o{ refundCase : requestedBy
  reportIntake {
    field id
    field userId
    field listingId
    field typeId
    field complaintId
    field clientRequestId
    field reportDay
    field createdAt
  }
  account ||--o{ reportIntake : userId
  listing ||--o{ reportIntake : listingId
  complaintType ||--o{ reportIntake : typeId
  complaint ||--o{ reportIntake : complaintId
  documentAccessRequest ||--o{ reportIntake : clientRequestId
  roadmapItem {
    field id
    field title
    field summary
    field prdSlug
    field activationStatus
    field guardrails
    field activationReason
  }
  role {
    field id
    field roleKey
    field label
    field kind
    field usedIn
    field adminLevel
    field isAdminLevel
  }
  rolePermission {
    field id
    field roleId
    field permissionId
    field matrixVersion
  }
  role ||--o{ rolePermission : roleId
  permission ||--o{ rolePermission : permissionId
  routingSetting {
    field id
    field responseHours
    field dayStartHour
    field dayEndHour
    field weightResponse
    field weightClosure
    field weightRating
    field neutralResponseHours
    field neutralClosurePercent
    field neutralRating
    field updatedBy
  }
  runBook {
    field id
    field title
    field situation
    field steps
    field sourceComplaintId
    field status
    field createdBy
    field approvedBy
    field approvedAt
  }
  complaint ||--o{ runBook : sourceComplaintId
  account ||--o{ runBook : createdBy
  employee ||--o{ runBook : approvedBy
  savedListing {
    field id
    field buyerId
    field sessionId
    field listingId
    field savedAt
    field deletedAt
  }
  listing ||--o{ savedListing : listingId
  account ||--o{ savedListing : buyerId
  screen {
    field id
    field hubKey
    field title
    field area
    field summary
    field route
    field sampleUrl
    field persona
    field savesTo
    field showsFrom
    field ruleIds
  }
  searchEvent {
    field id
    field sessionId
    field locationQuery
    field filters
    field resultCount
    field isGuest
    field timestamp
  }
  seller {
    field id
    field accountId
    field role
    field kycStatus
    field assistedOnboarding
    field agentId
    field district
    field address
    field aadhaarMaskedReference
    field rejectionCount
    field reapplyAllowedAt
    field kycSubmittedAt
    field sellerReasonCategory
    field internalReason
    field createdAt
  }
  account ||--o{ seller : accountId
  geography ||--o{ seller : district
  employee ||--o{ seller : agentId
  servicePackage {
    field id
    field name
    field serviceType
    field amountInr
    field inclusions
    field version
    field status
    field packageKey
    field priceMinor
    field currency
    field accessPeriodDays
    field onSaleFrom
    field onSaleTo
    field createdBy
    field approvedBy
    field approvedAt
  }
  account ||--o{ servicePackage : createdBy
  account ||--o{ servicePackage : approvedBy
  siteVisit {
    field id
    field listingId
    field leadId
    field buyerId
    field source
    field status
    field requestedSlotAt
    field locationClear
    field hostAgreed
    field hostParty
    field coordinatorAvailable
    field scheduledAt
    field meetingPointText
    field coordinatorType
    field coordinatorUserId
    field buyerConfirmed
    field hostConfirmed
    field noShowParty
    field buyerFeedback
    field mismatchFlag
    field complaintFlag
    field outcomeReason
    field nextAction
    field createdAt
    field buyerMobileHash
    field sourceEventId
    field outcome
    field readinessCheckedBy
    field readinessCheckedAt
    field readinessConfirmedAt
    field meetingPointGeo
    field buyerConfirmedAt
    field hostConfirmedAt
    field scheduledBy
    field buyerAttended
    field coordinatorAttended
    field nextActionDueAt
    field outcomeRecordedBy
    field outcomeRecordedAt
    field outcomeClientRequestId
    field previousVisitId
    field updatedAt
  }
  listing ||--o{ siteVisit : listingId
  buyerLead ||--o{ siteVisit : leadId
  account ||--o{ siteVisit : buyerId
  employee ||--o{ siteVisit : coordinatorUserId
  account ||--o{ siteVisit : readinessCheckedBy
  account ||--o{ siteVisit : scheduledBy
  account ||--o{ siteVisit : outcomeRecordedBy
  documentAccessRequest ||--o{ siteVisit : outcomeClientRequestId
  siteVisit ||--o{ siteVisit : previousVisitId
  siteVisitAuditLog {
    field id
    field visitId
    field action
    field oldStatus
    field newStatus
    field actorId
    field actorType
    field reason
    field metadata
    field createdAt
  }
  siteVisit ||--o{ siteVisitAuditLog : visitId
  employee ||--o{ siteVisitAuditLog : actorId
  siteVisitChangeRequest {
    field id
    field visitId
    field buyerId
    field kind
    field preferredSlot
    field reason
    field status
    field createdAt
    field type
    field preferredSlotAt
    field note
    field createdBy
    field handledBy
    field handledAt
  }
  siteVisit ||--o{ siteVisitChangeRequest : visitId
  account ||--o{ siteVisitChangeRequest : createdBy
  account ||--o{ siteVisitChangeRequest : handledBy
  account ||--o{ siteVisitChangeRequest : buyerId
  siteVisitIssue {
    field id
    field visitId
    field type
    field description
    field flaggedBy
    field flaggedAt
    field clientRequestId
    field holdDecision
    field holdDecisionReason
    field holdDecidedBy
    field holdDecidedAt
    field verificationDecisionId
    field complaintEscalatedAt
    field holdReason
    field decidedBy
  }
  siteVisit ||--o{ siteVisitIssue : visitId
  account ||--o{ siteVisitIssue : flaggedBy
  documentAccessRequest ||--o{ siteVisitIssue : clientRequestId
  account ||--o{ siteVisitIssue : holdDecidedBy
  verificationDecision ||--o{ siteVisitIssue : verificationDecisionId
  employee ||--o{ siteVisitIssue : decidedBy
  siteVisitOutbox {
    field id
    field eventType
    field payload
    field createdAt
    field publishedAt
    field attempts
  }
  transactionMilestone {
    field id
    field leadId
    field listingId
    field buyerId
    field brokerAttributionId
    field stage
    field stale
    field note
    field nextAction
    field nextActionOwner
    field dropReason
    field blockers
    field documentGate
    field disputeGate
    field visitGate
    field paymentGate
    field estimatedNextContact
    field agreedPriceInr
    field agreedOn
    field agreedPriceRecordedBy
    field priceDisputed
    field priceDisputeNote
    field ownerKycStatus
    field ownerKycRef
    field createdAt
    field updatedAt
  }
  buyerLead ||--o{ transactionMilestone : leadId
  listing ||--o{ transactionMilestone : listingId
  account ||--o{ transactionMilestone : buyerId
  attributionClaim ||--o{ transactionMilestone : brokerAttributionId
  trustContent {
    field id
    field listingId
    field geographyId
    field contentType
    field title
    field language
    field durationSeconds
    field mediaUrl
    field status
    field sourceFlagged
    field reviewNote
    field createdBy
    field createdAt
    field storagePath
    field createdDate
    field sourceDescription
  }
  listing ||--o{ trustContent : listingId
  geography ||--o{ trustContent : geographyId
  employee ||--o{ trustContent : createdBy
  trustContentAuditLog {
    field id
    field contentId
    field adminId
    field oldStatus
    field newStatus
    field reason
  }
  trustContent ||--o{ trustContentAuditLog : contentId
  employee ||--o{ trustContentAuditLog : adminId
  userPermissionGrant {
    field id
    field userId
    field permissionId
    field effect
    field grantedBy
    field approvedBy
    field changeRequestId
    field reason
    field grantedAt
    field expiresAt
    field revokedAt
    field revokedBy
  }
  account ||--o{ userPermissionGrant : userId
  permission ||--o{ userPermissionGrant : permissionId
  account ||--o{ userPermissionGrant : grantedBy
  account ||--o{ userPermissionGrant : approvedBy
  permissionChangeRequest ||--o{ userPermissionGrant : changeRequestId
  account ||--o{ userPermissionGrant : revokedBy
  verificationDecision {
    field id
    field listingId
    field adminId
    field decision
    field reason
    field secondReviewerId
    field checklist
    field decidedAt
    field requiredFields
    field reviewChecklistSnapshot
  }
  listing ||--o{ verificationDecision : listingId
  employee ||--o{ verificationDecision : adminId
  employee ||--o{ verificationDecision : secondReviewerId
  verificationNextAction {
    field id
    field listingId
    field decision
    field action
    field ownerRole
    field status
    field createdAt
    field decisionId
    field ownerId
    field dueAt
  }
  listing ||--o{ verificationNextAction : listingId
  verificationDecision ||--o{ verificationNextAction : decisionId
  account ||--o{ verificationNextAction : ownerId
```

## Documents

| Document | What was taken from it |
|---|---|
| .agent/skills/product-doc-authoring/SKILL.md | how the product team writes its documents; explains the FR, BR and PD numbers; no product rule |
| .agent/skills/product-doc-authoring/references/prd-template.md | the empty template of a document; no product rule |
| README.md | how to run the documentation website; no product rule |
| blog/2019-05-28-first-blog-post.md | sample text of the documentation tool; nothing for the site |
| blog/2019-05-29-long-blog-post.md | sample text of the documentation tool; nothing for the site |
| blog/2021-08-01-mdx-blog-post.md | sample text of the documentation tool; nothing for the site |
| blog/2021-08-26-welcome/index.md | sample text of the documentation tool; nothing for the site |
| coverage-report/README.md | PRD-vs-template audit status; open PRD conflicts on payout eligibility, commission status and deal enums; boundary image sharing still open |
| coverage-report/detail/UC-01-05-seller.md | Coverage record for seller use cases UC-01 to UC-05: which requirements each use case touches; used as a cross-check, no extra screens beyond the PRDs. |
| coverage-report/detail/UC-06-10-broker.md | Broker audit: known document contradictions (payout amount, deal creation, status words, appeal roles), used to frame questions |
| coverage-report/detail/UC-11-15-buyer.md | Audit of the PRDs against the source use cases (older doc versions): used to spot contradictions since resolved (boundary hidden unless approved, AI boundary blocks, page error state); open: trust languages, paid documents. |
| coverage-report/detail/UC-16-20-buyer.md | PRD-vs-template audit: monitoring not a hub action, buyer-turned-owner lacks an owner model, suspected alerts hidden by decision, financing and deal gaps, UC-26 booking-payment drift. Used as cross-check only. |
| coverage-report/detail/UC-21-25-admin-BASELINE.md | Old short-PRD audit of UC-21..25: weak spots were next actions, mismatch block, second review being only an ID field, escalations with no queue. Most since closed in the PRDs |
| coverage-report/detail/UC-24-32-reaudit-on-main.md | UC-25 and UC-29 PRDs now have no missing items; open: role matrix pending approval (Q-004), UC-22/UC-25 mislabels, pricing and early-enable audit permission keys not registered |
| coverage-report/detail/UC-26-30-admin-BASELINE.md | Audit of PRDs vs template (no site items). Notes UC-27 SLA and Report button deviate from scope list; UC-30 phase conflict with financing PRD; several outcomes lack status values. |
| coverage-report/detail/UC-31-33-deferred-and-non-template-BASELINE.md | Baseline audit: deferral preserved for UC-31/32; P1 guard rule stated unevenly across the three; Build-now is none except the guard. Rest covers PRD hygiene and other PRDs, no new screens for this area. |
| docs/decisions/engineering/index.md | Empty index; no cross-cutting engineering decisions |
| docs/decisions/product/index.md | Empty index; no cross-cutting product decisions |
| docs/guide.md | How to read IDs (BR, PD, US, FR, EC) and document sections; no product behaviour |
| docs/products/admin/admin-ai-assist.md | Labelled suggestions with evidence, no %, 2 source families else no recommendation, confirm/correct/dismiss/report, reject flagged doc only after own response, guardrail approved by a second admin, suppression/kill switch, incidents |
| docs/products/admin/admin-boundary-validation.md | 5 confidence levels and 5 sources, approve/reject only (no drawing), pin only unless approved SUBMITTED+, per-photo approve/reject with reason, overlap warning, MAJOR/MINOR mismatch, field check with priority, unclear document map |
| docs/products/admin/admin-complaints.md | Report button, six types, 5/day; queue with owner, priority, SLA, flags; decisions by role; hold only via Admin by default; approved outcome templates; no close until told; merge, reopen, run books. |
| docs/products/admin/admin-crm-lead.md | Support CRM: one requirement per lead, intent set by support (reason to lower), block lead, follow-ups in future, overdue incl. no data after 48h, up to 10 matches saved explicitly, route to visit/booking. |
| docs/products/admin/admin-partner-panel.md | Closed reviewed panel (second Admin approves); customer sees exact details and consents/withdraws in app; no documents shared; partner secure link with code; finance off; stop, suspend, incidents. |
| docs/products/admin/admin-payments-refunds.md | Quote+terms before pay, success/failed/pending, paid+permission+ready gate checked at delivery, waiver, duplicate, refund with maker and separate executor, disputes, two paid services, package approval. |
| docs/products/admin/admin-rbac-audit.md | Permission-checked actions, blocked ones logged with a way to ask, change requests with second admin, temporary access with end date, no last-admin removal, audit search/timeline/export with reason, access review, incidents Open/Contained/Resolved |
| docs/products/admin/admin-remote-monitoring-ops.md | Request with scope acceptance, area check, ownership proof, plan catalog, activation gate + schedule, field tasks/reports with geo photos, Admin review with summary, suspected alert -> site check -> confirm, recheck, owner-safe status. |
| docs/products/admin/admin-site-visit.md | Eight visit states; readiness, both confirmations, eligible coordinator, live listing; outcome rules and linked reschedule; queue flags; field agent sees own only; buyer status/change request; Admin hold on issue. |
| docs/products/admin/admin-support-portal.md | Support on phone and desktop, review-first with recorded corrections, plain-words search showing adjustable filters, role-limited and read-only |
| docs/products/admin/admin-verification-decision.md | 5 outcomes, reason min 20, different second reviewer for high risk, MAJOR mismatch hard-blocks Verified, every status change records a decision, PENDING_INFO lists fields, next action with owner and due date, appeals in own queue, HOLD anytime |
| docs/products/broker/broker-commission-payout.md | Admin commission rules by state/region/India (flat or %, token or completion), payout needs valid claim, verified broker, Finance, Legal; payout record; broker sees safe status |
| docs/products/broker/broker-deal-dashboard.md | Read-only broker deals: safe summary, stage, status, commission label (no amount), blocker, last updated, stage/district filter, admin stage changes with reason, reassignment tells both brokers |
| docs/products/broker/broker-dispute-resolution.md | Human-only disputes: open/pending/escalated/resolved/rejected, six reasons + Other, broker sees safe label only, 2 appeals in 30 days, payout blocked while open, deal may proceed |
| docs/products/broker/broker-lead-routing.md | District(s)+optional pincodes; listing broker first, else verified area brokers ranked by weights; 2 working hours 8-21; miss moves lead or tells support; override with reason |
| docs/products/broker/broker-marketing-assets.md | Share card from public allowlist in 6 languages, contact selector, reshare warning with date/opened, held personal message, reports, payload snapshot, unavailable page; boundary image waits on Q-007 |
| docs/products/broker/broker-onboarding.md | Broker signs up under "someone else's land", districts+pincodes, Aadhaar-only KYC, limited mode, approve/reject/more-info, 24h/3 reapply, duplicate hold with assignee and 7-day limit, admin-assisted signup with note |
| docs/products/broker/broker-source-attribution.md | Land-source/buyer-lead claims with consent, 10 a day, immutable time, duplicate flag, safe status labels, payout eligibility snapshot, admin decision with reason and broker notice |
| docs/products/buyer/buyer-booking-milestone.md | Deal stages with note+next action, advisory gates+admin override, payment blocked, buyer sees stage/guidance/next contact only, private agreed price with dispute, owner KYC, blockers, stale, outside-payment complaint. |
| docs/products/buyer/buyer-document-access.md | Free summary labels + caution; full docs need login + paid bundle; statuses PENDING_PAYMENT/UNDER_REVIEW/APPROVED/REJECTED/EXPIRED; view-only watermarked; duplicate guard; notify-me; expiry then buy again. |
| docs/products/buyer/buyer-financing-capture.md | Capture only: Yes/No/Not sure, budget, own money, checklist Have/Dont have/Not sure (6 categories), support call + approved script, handoff flag, demand report with medians; no scores, lenders or fees. |
| docs/products/buyer/buyer-map-view.md | Draw a boundary only when approved: solid Verified, dashed Approximate (approved submitted), else pin and Boundary Pending; tooltip; text fallback with distance to town; context layers; overlap flag for admin only. |
| docs/products/buyer/buyer-monitoring-reports.md | Owner sees only approved reports and confirmed alerts (never suspected), fixed scope banner, photos, recheck with note and in-progress state, pending and Delayed states, push on new report or confirmed alert. |
| docs/products/buyer/buyer-pdp.md | Property page: price exact/range/on request, documents summary, trust content, CTAs shown only when possible, completeness label, Report (signed in), unavailable with alternatives, error with retry. |
| docs/products/buyer/buyer-request-hub.md | Five request types from one hub, mobile plus consent, guest OTP confirm (skippable), 24h merge, spam flag, per-type confirmation, visit slot tomorrow to 14 days, support queues, offline entry, out-of-area flag. |
| docs/products/buyer/buyer-search.md | Guest search by place, budget, type; only VERIFIED; list/map; no-result and out-of-area lead capture; hidden price stays in budget results as Price on Request; login only for documents, visit, booking. |
| docs/products/buyer/buyer-share-save.md | Save (guest session, moves on sign-in, soft prompt), saved list newest first with No longer available, share card of public fields, link carries shared_by=buyer, opens tracked, save/share never create leads. |
| docs/products/buyer/buyer-trust-content.md | Walkthroughs/reels reviewed before publish; source and date always shown; language label; listing else area content; neutral placeholder; reject/edit/remove; public reels feed is listed as Phase 2. |
| docs/products/deferred/partner-marketplace.md | Deferred. Current phase is only the closed-gate guard: no directory, request or partner screens; app shows only the closed-panel path (Admin refers). All else P3/later. |
| docs/products/deferred/pricing-intelligence.md | Deferred. Current phase is only the guard: no estimate or estimate area at price entry or in CRM; support guides price by hand. No new screens. |
| docs/products/deferred/satellite-drone-monitoring.md | Deferred. Current phase is only the guard: owner never sees an imagery option; staff see only manual plans. Review queue, enrollment, cost screens are later. |
| docs/products/index.md | Index page only; no requirements |
| docs/products/seller/seller-demand-visibility.md | Three counts (visits, shortlists, interest), weekly trend, peer band (block then district, min 5, 30 days), nudge below 2 interest in 14 days with 7-day dismiss and CTA, paused totals, high-demand prompt and internal list. |
| docs/products/seller/seller-document-control.md | Platform decides sharing by document type; owner sees documents and review status only, never requests or buyers; page must say KYC is never shown and nothing is public; no owner permissions. |
| docs/products/seller/seller-listing-status.md | Seller-facing status labels, list with filter and last update, completeness, more-info (3 max), edits (price live 3 per month, others pause), withdraw, appeal twice in 30 days, safe reasons, push on status change. |
| docs/products/seller/seller-listing-submission.md | Role first; minimum data for ID; plot number optional until go-live; ROR needed to go live; one listing per person per plot; exact or range price; 5 property types; 10 photos, 3 videos; disputed land saved as flagged draft; completion score. |
| docs/products/seller/seller-onboarding.md | Profile first; drafts/submission before KYC, documents and buyer contact blocked until approved; Aadhaar KYC with statuses, notifications, safe reasons, reapply after 24h up to 3 times, agent-registered seller must self-confirm. |
| docs/products/user-onboarding-and-roles.md | Phone+OTP only, call after failed delivery, terms re-accept, 12-month re-check, one device 30 days, assisted invite (10 min, no account before OTP), field agent link, delete/recover, suspension, name must match Aadhaar and locks after KYC. |
| src/pages/markdown-page.md | sample page of the documentation tool; nothing for the site |
| prototype/BhoomiPe-project-hub.html | 192 screens with their tables and rules, 10 main flows, the table connections and five rules that contradict each other |
| prototype/BhoomiPe-prototype.html | every screen clickable, its words, 314 texts each in English, Hindi and Odia, colours, and the versions of each screen (wrong code, no network, blocked) |
