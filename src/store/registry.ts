/**
 * store/registry.ts — every entity mockup in src/data, keyed by entity key.
 * The platform importer reads the same list: one entry = one entity (model + rows + spec + rules).
 */
import type { EntityMeta, EntityRecord } from '../lib/entity'
import type { BusinessRule } from '../lib/validation'
import { accountMeta, accounts, accountRules } from '../data/account'
import { aiGuardrailMeta, aiGuardrails, aiGuardrailRules } from '../data/aiGuardrail'
import { aiSuggestionMeta, aiSuggestions, aiSuggestionRules } from '../data/aiSuggestion'
import { analyticsEventMeta, analyticsEvents } from '../data/analyticsEvent'
import { attributionClaimMeta, attributionClaims, attributionClaimRules } from '../data/attributionClaim'
import { attributionDisputeMeta, attributionDisputes, attributionDisputeRules } from '../data/attributionDispute'
import { auditLogMeta, auditLogs } from '../data/auditLog'
import { boundaryGeometryMeta, boundaryGeometries, boundaryGeometryRules } from '../data/boundaryGeometry'
import { brokerMeta, brokers, brokerRules } from '../data/broker'
import { brokerShareEventMeta, brokerShareEvents, brokerShareEventRules } from '../data/brokerShareEvent'
import { buyerLeadMeta, buyerLeads, buyerLeadRules } from '../data/buyerLead'
import { buyerRequirementMeta, buyerRequirements } from '../data/buyerRequirement'
import { commissionPayoutMeta, commissionPayouts } from '../data/commissionPayout'
import { commissionRuleMeta, commissionRules, commissionRuleRules } from '../data/commissionRule'
import { completionItemMeta, completionItems, completionItemRules } from '../data/completionItem'
import { complaintMeta, complaints, complaintRules } from '../data/complaint'
import { dealMeta, deals, dealRules } from '../data/deal'
import { demandSnapshotMeta, demandSnapshots } from '../data/demandSnapshot'
import { documentAccessRequestMeta, documentAccessRequests, documentAccessRequestRules } from '../data/documentAccessRequest'
import { documentSharingRuleMeta, documentSharingRules } from '../data/documentSharingRule'
import { employeeMeta, employees, employeeRules } from '../data/employee'
import { fieldCheckTaskMeta, fieldCheckTasks } from '../data/fieldCheckTask'
import { fieldReportMeta, fieldReports } from '../data/fieldReport'
import { financingNeedMeta, financingNeeds } from '../data/financingNeed'
import { geographyMeta, geographies, geographyRules } from '../data/geography'
import { interestLeadMeta, interestLeads } from '../data/interestLead'
import { knowledgeArticleMeta, knowledgeArticles } from '../data/knowledgeArticle'
import { leadFollowUpMeta, leadFollowUps } from '../data/leadFollowUp'
import { listingMeta, listings, listingRules } from '../data/listing'
import { listingDocumentMeta, listingDocuments, listingDocumentRules } from '../data/listingDocument'
import { mediaAssetMeta, mediaAssets, mediaAssetRules } from '../data/mediaAsset'
import { monitoringFieldTaskMeta, monitoringFieldTasks } from '../data/monitoringFieldTask'
import { monitoringSubscriptionMeta, monitoringSubscriptions, monitoringSubscriptionRules } from '../data/monitoringSubscription'
import { moreInfoRequestMeta, moreInfoRequests } from '../data/moreInfoRequest'
import { notificationMeta, notifications, notificationRules } from '../data/notification'
import { notifySubscriptionMeta, notifySubscriptions } from '../data/notifySubscription'
import { paidServiceOrderMeta, paidServiceOrders, paidServiceOrderRules } from '../data/paidServiceOrder'
import { partnerMeta, partners, partnerRules } from '../data/partner'
import { partnerIncidentMeta, partnerIncidents } from '../data/partnerIncident'
import { partnerReferralMeta, partnerReferrals } from '../data/partnerReferral'
import { paymentTransactionMeta, paymentTransactions } from '../data/paymentTransaction'
import { permissionChangeRequestMeta, permissionChangeRequests } from '../data/permissionChangeRequest'
import { personaMeta, personas } from '../data/persona'
import { refundCaseMeta, refundCases } from '../data/refundCase'
import { roadmapItemMeta, roadmapItems } from '../data/roadmapItem'
import { routingSettingMeta, routingSettings } from '../data/routingSetting'
import { roleMeta, roles } from '../data/role'
import { savedListingMeta, savedListings, savedListingRules } from '../data/savedListing'
import { sellerMeta, sellers, sellerRules } from '../data/seller'
import { servicePackageMeta, servicePackages } from '../data/servicePackage'
import { siteVisitMeta, siteVisits, siteVisitRules } from '../data/siteVisit'
import { siteVisitChangeRequestMeta, siteVisitChangeRequests } from '../data/siteVisitChangeRequest'
import { transactionMilestoneMeta, transactionMilestones, transactionMilestoneRules } from '../data/transactionMilestone'
import { trustContentMeta, trustContents, trustContentRules } from '../data/trustContent'
import { verificationDecisionMeta, verificationDecisions } from '../data/verificationDecision'
import { verificationNextActionMeta, verificationNextActions } from '../data/verificationNextAction'

import { documentAuditLogMeta, documentAuditLogs } from '../data/documentAuditLog'
import { moreInfoResponseMeta, moreInfoResponses } from '../data/moreInfoResponse'
import { listingMediaMeta, listingMedias } from '../data/listingMedia'
import { kycReviewMeta, kycReviews } from '../data/kycReview'
import { dealAuditLogMeta, dealAuditLogs } from '../data/dealAuditLog'
import { attributionDisputeClaimMeta, attributionDisputeClaims } from '../data/attributionDisputeClaim'
import { attributionDisputeAuditLogMeta, attributionDisputeAuditLogs } from '../data/attributionDisputeAuditLog'
import { brokerShareClickEventMeta, brokerShareClickEvents } from '../data/brokerShareClickEvent'
import { brokerKycDocumentMeta, brokerKycDocuments } from '../data/brokerKycDocument'
import { brokerKycAuditLogMeta, brokerKycAuditLogs } from '../data/brokerKycAuditLog'
import { attributionAuditLogMeta, attributionAuditLogs } from '../data/attributionAuditLog'
import { milestoneTransitionLogMeta, milestoneTransitionLogs } from '../data/milestoneTransitionLog'
import { milestoneGateCheckMeta, milestoneGateChecks } from '../data/milestoneGateCheck'
import { gateCheckOverrideMeta, gateCheckOverrides } from '../data/gateCheckOverride'
import { milestoneBlockerMeta, milestoneBlockers } from '../data/milestoneBlocker'
import { documentAccessAuditLogMeta, documentAccessAuditLogs } from '../data/documentAccessAuditLog'
import { documentDeliveryEventMeta, documentDeliveryEvents } from '../data/documentDeliveryEvent'
import { landmarkCacheMeta, landmarkCaches } from '../data/landmarkCache'
import { boundaryOverlapFlagMeta, boundaryOverlapFlags } from '../data/boundaryOverlapFlag'
import { mapInteractionEventMeta, mapInteractionEvents } from '../data/mapInteractionEvent'
import { fieldReportPhotoMeta, fieldReportPhotos } from '../data/fieldReportPhoto'
import { encroachmentAlertMeta, encroachmentAlerts } from '../data/encroachmentAlert'
import { recheckRequestMeta, recheckRequests } from '../data/recheckRequest'
import { documentSummaryMeta, documentSummaries } from '../data/documentSummary'
import { buyerLeadRoutingEventMeta, buyerLeadRoutingEvents } from '../data/buyerLeadRoutingEvent'
import { searchEventMeta, searchEvents } from '../data/searchEvent'
import { listingImpressionEventMeta, listingImpressionEvents } from '../data/listingImpressionEvent'
import { buyerShareEventMeta, buyerShareEvents } from '../data/buyerShareEvent'
import { buyerShareClickEventMeta, buyerShareClickEvents } from '../data/buyerShareClickEvent'
import { trustContentAuditLogMeta, trustContentAuditLogs } from '../data/trustContentAuditLog'
import { aiSignalMeta, aiSignals } from '../data/aiSignal'
import { aiSuggestionViewMeta, aiSuggestionViews } from '../data/aiSuggestionView'
import { aiSuggestionActionMeta, aiSuggestionActions } from '../data/aiSuggestionAction'
import { aiDecisionLinkMeta, aiDecisionLinks } from '../data/aiDecisionLink'
import { aiIncidentMeta, aiIncidents } from '../data/aiIncident'
import { aiSuppressionMeta, aiSuppressions } from '../data/aiSuppression'
import { aiAssistAuditLogMeta, aiAssistAuditLogs } from '../data/aiAssistAuditLog'
import { complaintTypeMeta, complaintTypes } from '../data/complaintType'
import { complaintPartyMeta, complaintParties } from '../data/complaintParty'
import { complaintLinkMeta, complaintLinks } from '../data/complaintLink'
import { complaintNoteMeta, complaintNotes } from '../data/complaintNote'
import { complaintContactMeta, complaintContacts } from '../data/complaintContact'
import { complaintDecisionMeta, complaintDecisions } from '../data/complaintDecision'
import { outcomeTemplateMeta, outcomeTemplates } from '../data/outcomeTemplate'
import { complaintKnowledgeLinkMeta, complaintKnowledgeLinks } from '../data/complaintKnowledgeLink'
import { runBookMeta, runBooks } from '../data/runBook'
import { reportIntakeMeta, reportIntakes } from '../data/reportIntake'
import { complaintAuditLogMeta, complaintAuditLogs } from '../data/complaintAuditLog'
import { complaintOutboxMeta, complaintOutboxes } from '../data/complaintOutbox'
import { leadListingMatchMeta, leadListingMatchs } from '../data/leadListingMatch'
import { partnerContactMeta, partnerContacts } from '../data/partnerContact'
import { partnerReviewMeta, partnerReviews } from '../data/partnerReview'
import { referralConsentMeta, referralConsents } from '../data/referralConsent'
import { handoffPacketMeta, handoffPackets } from '../data/handoffPacket'
import { handoffAccessLogMeta, handoffAccessLogs } from '../data/handoffAccessLog'
import { referralAuditLogMeta, referralAuditLogs } from '../data/referralAuditLog'
import { referralOutboxMeta, referralOutboxes } from '../data/referralOutbox'
import { gatewayEventMeta, gatewayEvents } from '../data/gatewayEvent'
import { paymentAuditLogMeta, paymentAuditLogs } from '../data/paymentAuditLog'
import { paymentOutboxMeta, paymentOutboxes } from '../data/paymentOutbox'
import { permissionMeta, permissions } from '../data/permission'
import { rolePermissionMeta, rolePermissions } from '../data/rolePermission'
import { userPermissionGrantMeta, userPermissionGrants } from '../data/userPermissionGrant'
import { auditSealMeta, auditSeals } from '../data/auditSeal'
import { auditGapMeta, auditGaps } from '../data/auditGap'
import { auditExportMeta, auditExports } from '../data/auditExport'
import { accessIncidentMeta, accessIncidents } from '../data/accessIncident'
import { monitoringServiceAreaMeta, monitoringServiceAreas } from '../data/monitoringServiceArea'
import { monitoringPlanMeta, monitoringPlans } from '../data/monitoringPlan'
import { monitoringInterestMeta, monitoringInterests } from '../data/monitoringInterest'
import { ownershipProofDocumentMeta, ownershipProofDocuments } from '../data/ownershipProofDocument'
import { monitoringAuditLogMeta, monitoringAuditLogs } from '../data/monitoringAuditLog'
import { monitoringOutboxMeta, monitoringOutboxes } from '../data/monitoringOutbox'
import { siteVisitAuditLogMeta, siteVisitAuditLogs } from '../data/siteVisitAuditLog'
import { siteVisitIssueMeta, siteVisitIssues } from '../data/siteVisitIssue'
import { siteVisitOutboxMeta, siteVisitOutboxes } from '../data/siteVisitOutbox'
import { appSettingMeta, appSettings, appSettingRules } from '../data/appSetting'
import { inviteMeta, invites } from '../data/invite'
import { screenMeta, screens } from '../data/screen'

/** `rules` run on every save, before the rules in meta that need today's date or compare two fields. */
export type RegistryEntry = { meta: EntityMeta; rows: EntityRecord[]; rules?: BusinessRule[] }

export const REGISTRY = {
  account: { meta: accountMeta, rules: accountRules, rows: accounts as unknown as EntityRecord[] },
  aiGuardrail: { meta: aiGuardrailMeta, rules: aiGuardrailRules, rows: aiGuardrails as unknown as EntityRecord[] },
  aiSuggestion: { meta: aiSuggestionMeta, rules: aiSuggestionRules, rows: aiSuggestions as unknown as EntityRecord[] },
  analyticsEvent: { meta: analyticsEventMeta, rows: analyticsEvents as unknown as EntityRecord[] },
  attributionClaim: { meta: attributionClaimMeta, rules: attributionClaimRules, rows: attributionClaims as unknown as EntityRecord[] },
  attributionDispute: { meta: attributionDisputeMeta, rules: attributionDisputeRules, rows: attributionDisputes as unknown as EntityRecord[] },
  auditLog: { meta: auditLogMeta, rows: auditLogs as unknown as EntityRecord[] },
  boundaryGeometry: { meta: boundaryGeometryMeta, rules: boundaryGeometryRules, rows: boundaryGeometries as unknown as EntityRecord[] },
  broker: { meta: brokerMeta, rules: brokerRules, rows: brokers as unknown as EntityRecord[] },
  brokerShareEvent: { meta: brokerShareEventMeta, rules: brokerShareEventRules, rows: brokerShareEvents as unknown as EntityRecord[] },
  buyerLead: { meta: buyerLeadMeta, rules: buyerLeadRules, rows: buyerLeads as unknown as EntityRecord[] },
  buyerRequirement: { meta: buyerRequirementMeta, rows: buyerRequirements as unknown as EntityRecord[] },
  commissionPayout: { meta: commissionPayoutMeta, rows: commissionPayouts as unknown as EntityRecord[] },
  commissionRule: { meta: commissionRuleMeta, rules: commissionRuleRules, rows: commissionRules as unknown as EntityRecord[] },
  completionItem: { meta: completionItemMeta, rules: completionItemRules, rows: completionItems as unknown as EntityRecord[] },
  complaint: { meta: complaintMeta, rules: complaintRules, rows: complaints as unknown as EntityRecord[] },
  deal: { meta: dealMeta, rules: dealRules, rows: deals as unknown as EntityRecord[] },
  demandSnapshot: { meta: demandSnapshotMeta, rows: demandSnapshots as unknown as EntityRecord[] },
  documentAccessRequest: { meta: documentAccessRequestMeta, rules: documentAccessRequestRules, rows: documentAccessRequests as unknown as EntityRecord[] },
  documentSharingRule: { meta: documentSharingRuleMeta, rows: documentSharingRules as unknown as EntityRecord[] },
  employee: { meta: employeeMeta, rules: employeeRules, rows: employees as unknown as EntityRecord[] },
  fieldCheckTask: { meta: fieldCheckTaskMeta, rows: fieldCheckTasks as unknown as EntityRecord[] },
  fieldReport: { meta: fieldReportMeta, rows: fieldReports as unknown as EntityRecord[] },
  financingNeed: { meta: financingNeedMeta, rows: financingNeeds as unknown as EntityRecord[] },
  geography: { meta: geographyMeta, rules: geographyRules, rows: geographies as unknown as EntityRecord[] },
  interestLead: { meta: interestLeadMeta, rows: interestLeads as unknown as EntityRecord[] },
  knowledgeArticle: { meta: knowledgeArticleMeta, rows: knowledgeArticles as unknown as EntityRecord[] },
  leadFollowUp: { meta: leadFollowUpMeta, rows: leadFollowUps as unknown as EntityRecord[] },
  listing: { meta: listingMeta, rules: listingRules, rows: listings as unknown as EntityRecord[] },
  listingDocument: { meta: listingDocumentMeta, rules: listingDocumentRules, rows: listingDocuments as unknown as EntityRecord[] },
  mediaAsset: { meta: mediaAssetMeta, rules: mediaAssetRules, rows: mediaAssets as unknown as EntityRecord[] },
  monitoringFieldTask: { meta: monitoringFieldTaskMeta, rows: monitoringFieldTasks as unknown as EntityRecord[] },
  monitoringSubscription: { meta: monitoringSubscriptionMeta, rules: monitoringSubscriptionRules, rows: monitoringSubscriptions as unknown as EntityRecord[] },
  moreInfoRequest: { meta: moreInfoRequestMeta, rows: moreInfoRequests as unknown as EntityRecord[] },
  notification: { meta: notificationMeta, rules: notificationRules, rows: notifications as unknown as EntityRecord[] },
  notifySubscription: { meta: notifySubscriptionMeta, rows: notifySubscriptions as unknown as EntityRecord[] },
  paidServiceOrder: { meta: paidServiceOrderMeta, rules: paidServiceOrderRules, rows: paidServiceOrders as unknown as EntityRecord[] },
  partner: { meta: partnerMeta, rules: partnerRules, rows: partners as unknown as EntityRecord[] },
  partnerIncident: { meta: partnerIncidentMeta, rows: partnerIncidents as unknown as EntityRecord[] },
  partnerReferral: { meta: partnerReferralMeta, rows: partnerReferrals as unknown as EntityRecord[] },
  paymentTransaction: { meta: paymentTransactionMeta, rows: paymentTransactions as unknown as EntityRecord[] },
  permissionChangeRequest: { meta: permissionChangeRequestMeta, rows: permissionChangeRequests as unknown as EntityRecord[] },
  persona: { meta: personaMeta, rows: personas as unknown as EntityRecord[] },
  refundCase: { meta: refundCaseMeta, rows: refundCases as unknown as EntityRecord[] },
  roadmapItem: { meta: roadmapItemMeta, rows: roadmapItems as unknown as EntityRecord[] },
  routingSetting: { meta: routingSettingMeta, rows: routingSettings as unknown as EntityRecord[] },
  role: { meta: roleMeta, rows: roles as unknown as EntityRecord[] },
  savedListing: { meta: savedListingMeta, rules: savedListingRules, rows: savedListings as unknown as EntityRecord[] },
  seller: { meta: sellerMeta, rules: sellerRules, rows: sellers as unknown as EntityRecord[] },
  servicePackage: { meta: servicePackageMeta, rows: servicePackages as unknown as EntityRecord[] },
  siteVisit: { meta: siteVisitMeta, rules: siteVisitRules, rows: siteVisits as unknown as EntityRecord[] },
  siteVisitChangeRequest: { meta: siteVisitChangeRequestMeta, rows: siteVisitChangeRequests as unknown as EntityRecord[] },
  transactionMilestone: { meta: transactionMilestoneMeta, rules: transactionMilestoneRules, rows: transactionMilestones as unknown as EntityRecord[] },
  trustContent: { meta: trustContentMeta, rules: trustContentRules, rows: trustContents as unknown as EntityRecord[] },
  verificationDecision: { meta: verificationDecisionMeta, rows: verificationDecisions as unknown as EntityRecord[] },
  verificationNextAction: { meta: verificationNextActionMeta, rows: verificationNextActions as unknown as EntityRecord[] },
  documentAuditLog: { meta: documentAuditLogMeta, rows: documentAuditLogs as unknown as EntityRecord[] },
  moreInfoResponse: { meta: moreInfoResponseMeta, rows: moreInfoResponses as unknown as EntityRecord[] },
  listingMedia: { meta: listingMediaMeta, rows: listingMedias as unknown as EntityRecord[] },
  kycReview: { meta: kycReviewMeta, rows: kycReviews as unknown as EntityRecord[] },
  dealAuditLog: { meta: dealAuditLogMeta, rows: dealAuditLogs as unknown as EntityRecord[] },
  attributionDisputeClaim: { meta: attributionDisputeClaimMeta, rows: attributionDisputeClaims as unknown as EntityRecord[] },
  attributionDisputeAuditLog: { meta: attributionDisputeAuditLogMeta, rows: attributionDisputeAuditLogs as unknown as EntityRecord[] },
  brokerShareClickEvent: { meta: brokerShareClickEventMeta, rows: brokerShareClickEvents as unknown as EntityRecord[] },
  brokerKycDocument: { meta: brokerKycDocumentMeta, rows: brokerKycDocuments as unknown as EntityRecord[] },
  brokerKycAuditLog: { meta: brokerKycAuditLogMeta, rows: brokerKycAuditLogs as unknown as EntityRecord[] },
  attributionAuditLog: { meta: attributionAuditLogMeta, rows: attributionAuditLogs as unknown as EntityRecord[] },
  milestoneTransitionLog: { meta: milestoneTransitionLogMeta, rows: milestoneTransitionLogs as unknown as EntityRecord[] },
  milestoneGateCheck: { meta: milestoneGateCheckMeta, rows: milestoneGateChecks as unknown as EntityRecord[] },
  gateCheckOverride: { meta: gateCheckOverrideMeta, rows: gateCheckOverrides as unknown as EntityRecord[] },
  milestoneBlocker: { meta: milestoneBlockerMeta, rows: milestoneBlockers as unknown as EntityRecord[] },
  documentAccessAuditLog: { meta: documentAccessAuditLogMeta, rows: documentAccessAuditLogs as unknown as EntityRecord[] },
  documentDeliveryEvent: { meta: documentDeliveryEventMeta, rows: documentDeliveryEvents as unknown as EntityRecord[] },
  landmarkCache: { meta: landmarkCacheMeta, rows: landmarkCaches as unknown as EntityRecord[] },
  boundaryOverlapFlag: { meta: boundaryOverlapFlagMeta, rows: boundaryOverlapFlags as unknown as EntityRecord[] },
  mapInteractionEvent: { meta: mapInteractionEventMeta, rows: mapInteractionEvents as unknown as EntityRecord[] },
  fieldReportPhoto: { meta: fieldReportPhotoMeta, rows: fieldReportPhotos as unknown as EntityRecord[] },
  encroachmentAlert: { meta: encroachmentAlertMeta, rows: encroachmentAlerts as unknown as EntityRecord[] },
  recheckRequest: { meta: recheckRequestMeta, rows: recheckRequests as unknown as EntityRecord[] },
  documentSummary: { meta: documentSummaryMeta, rows: documentSummaries as unknown as EntityRecord[] },
  buyerLeadRoutingEvent: { meta: buyerLeadRoutingEventMeta, rows: buyerLeadRoutingEvents as unknown as EntityRecord[] },
  searchEvent: { meta: searchEventMeta, rows: searchEvents as unknown as EntityRecord[] },
  listingImpressionEvent: { meta: listingImpressionEventMeta, rows: listingImpressionEvents as unknown as EntityRecord[] },
  buyerShareEvent: { meta: buyerShareEventMeta, rows: buyerShareEvents as unknown as EntityRecord[] },
  buyerShareClickEvent: { meta: buyerShareClickEventMeta, rows: buyerShareClickEvents as unknown as EntityRecord[] },
  trustContentAuditLog: { meta: trustContentAuditLogMeta, rows: trustContentAuditLogs as unknown as EntityRecord[] },
  aiSignal: { meta: aiSignalMeta, rows: aiSignals as unknown as EntityRecord[] },
  aiSuggestionView: { meta: aiSuggestionViewMeta, rows: aiSuggestionViews as unknown as EntityRecord[] },
  aiSuggestionAction: { meta: aiSuggestionActionMeta, rows: aiSuggestionActions as unknown as EntityRecord[] },
  aiDecisionLink: { meta: aiDecisionLinkMeta, rows: aiDecisionLinks as unknown as EntityRecord[] },
  aiIncident: { meta: aiIncidentMeta, rows: aiIncidents as unknown as EntityRecord[] },
  aiSuppression: { meta: aiSuppressionMeta, rows: aiSuppressions as unknown as EntityRecord[] },
  aiAssistAuditLog: { meta: aiAssistAuditLogMeta, rows: aiAssistAuditLogs as unknown as EntityRecord[] },
  complaintType: { meta: complaintTypeMeta, rows: complaintTypes as unknown as EntityRecord[] },
  complaintParty: { meta: complaintPartyMeta, rows: complaintParties as unknown as EntityRecord[] },
  complaintLink: { meta: complaintLinkMeta, rows: complaintLinks as unknown as EntityRecord[] },
  complaintNote: { meta: complaintNoteMeta, rows: complaintNotes as unknown as EntityRecord[] },
  complaintContact: { meta: complaintContactMeta, rows: complaintContacts as unknown as EntityRecord[] },
  complaintDecision: { meta: complaintDecisionMeta, rows: complaintDecisions as unknown as EntityRecord[] },
  outcomeTemplate: { meta: outcomeTemplateMeta, rows: outcomeTemplates as unknown as EntityRecord[] },
  complaintKnowledgeLink: { meta: complaintKnowledgeLinkMeta, rows: complaintKnowledgeLinks as unknown as EntityRecord[] },
  runBook: { meta: runBookMeta, rows: runBooks as unknown as EntityRecord[] },
  reportIntake: { meta: reportIntakeMeta, rows: reportIntakes as unknown as EntityRecord[] },
  complaintAuditLog: { meta: complaintAuditLogMeta, rows: complaintAuditLogs as unknown as EntityRecord[] },
  complaintOutbox: { meta: complaintOutboxMeta, rows: complaintOutboxes as unknown as EntityRecord[] },
  leadListingMatch: { meta: leadListingMatchMeta, rows: leadListingMatchs as unknown as EntityRecord[] },
  partnerContact: { meta: partnerContactMeta, rows: partnerContacts as unknown as EntityRecord[] },
  partnerReview: { meta: partnerReviewMeta, rows: partnerReviews as unknown as EntityRecord[] },
  referralConsent: { meta: referralConsentMeta, rows: referralConsents as unknown as EntityRecord[] },
  handoffPacket: { meta: handoffPacketMeta, rows: handoffPackets as unknown as EntityRecord[] },
  handoffAccessLog: { meta: handoffAccessLogMeta, rows: handoffAccessLogs as unknown as EntityRecord[] },
  referralAuditLog: { meta: referralAuditLogMeta, rows: referralAuditLogs as unknown as EntityRecord[] },
  referralOutbox: { meta: referralOutboxMeta, rows: referralOutboxes as unknown as EntityRecord[] },
  gatewayEvent: { meta: gatewayEventMeta, rows: gatewayEvents as unknown as EntityRecord[] },
  paymentAuditLog: { meta: paymentAuditLogMeta, rows: paymentAuditLogs as unknown as EntityRecord[] },
  paymentOutbox: { meta: paymentOutboxMeta, rows: paymentOutboxes as unknown as EntityRecord[] },
  permission: { meta: permissionMeta, rows: permissions as unknown as EntityRecord[] },
  rolePermission: { meta: rolePermissionMeta, rows: rolePermissions as unknown as EntityRecord[] },
  userPermissionGrant: { meta: userPermissionGrantMeta, rows: userPermissionGrants as unknown as EntityRecord[] },
  auditSeal: { meta: auditSealMeta, rows: auditSeals as unknown as EntityRecord[] },
  auditGap: { meta: auditGapMeta, rows: auditGaps as unknown as EntityRecord[] },
  auditExport: { meta: auditExportMeta, rows: auditExports as unknown as EntityRecord[] },
  accessIncident: { meta: accessIncidentMeta, rows: accessIncidents as unknown as EntityRecord[] },
  monitoringServiceArea: { meta: monitoringServiceAreaMeta, rows: monitoringServiceAreas as unknown as EntityRecord[] },
  monitoringPlan: { meta: monitoringPlanMeta, rows: monitoringPlans as unknown as EntityRecord[] },
  monitoringInterest: { meta: monitoringInterestMeta, rows: monitoringInterests as unknown as EntityRecord[] },
  ownershipProofDocument: { meta: ownershipProofDocumentMeta, rows: ownershipProofDocuments as unknown as EntityRecord[] },
  monitoringAuditLog: { meta: monitoringAuditLogMeta, rows: monitoringAuditLogs as unknown as EntityRecord[] },
  monitoringOutbox: { meta: monitoringOutboxMeta, rows: monitoringOutboxes as unknown as EntityRecord[] },
  siteVisitAuditLog: { meta: siteVisitAuditLogMeta, rows: siteVisitAuditLogs as unknown as EntityRecord[] },
  siteVisitIssue: { meta: siteVisitIssueMeta, rows: siteVisitIssues as unknown as EntityRecord[] },
  siteVisitOutbox: { meta: siteVisitOutboxMeta, rows: siteVisitOutboxes as unknown as EntityRecord[] },
  appSetting: { meta: appSettingMeta, rules: appSettingRules, rows: appSettings as unknown as EntityRecord[] },
  invite: { meta: inviteMeta, rows: invites as unknown as EntityRecord[] },
  screen: { meta: screenMeta, rows: screens as unknown as EntityRecord[] },
} satisfies Record<string, RegistryEntry>

export type EntityKey = keyof typeof REGISTRY

export const ENTITY_KEYS = Object.keys(REGISTRY) as EntityKey[]

export function metaOf(key: string): EntityMeta {
  const entry = (REGISTRY as Record<string, RegistryEntry>)[key]
  if (!entry) throw new Error(`Unknown entity: ${key}`)
  return entry.meta
}

export function rulesOf(key: string): BusinessRule[] {
  return (REGISTRY as Record<string, RegistryEntry>)[key]?.rules ?? []
}
