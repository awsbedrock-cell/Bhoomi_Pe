import { describe, expect, it } from 'vitest'
import { ENTITY_KEYS, REGISTRY } from '../../src/store/registry'

/** Phase-1 tables listed in the BhoomiPe project hub (Tables and fields). Later-phase tables are out of scope. */
const HUB_PHASE1 = `DemandMaterialisedView ListingDocument DocumentAccessRequest DocumentAuditLog MoreInfoRequest MoreInfoResponse Listing ListingMedia Seller KycReview
Deal DealAuditLog AttributionDispute AttributionDisputeClaim AttributionDisputeAuditLog BrokerShareEvent BrokerShareClickEvent BrokerProfile BrokerKycDocument BrokerKycAuditLog AttributionClaim AttributionAuditLog
TransactionMilestone MilestoneTransitionLog MilestoneGateCheck GateCheckOverride MilestoneBlocker DocumentAccessAuditLog DocumentDeliveryEvent DocumentNotifySubscription FinancingNeedRecord BoundaryGeometry LandmarkCache BoundaryOverlapFlag MapInteractionEvent FieldReport FieldReportPhoto EncroachmentAlert RecheckRequest DocumentSummary TrustContent BuyerLead BuyerLeadRoutingEvent Geography SearchEvent ListingImpressionEvent InterestLead SavedListing BuyerShareEvent BuyerShareClickEvent TrustContentAuditLog
AiGuardrailConfig AiSuggestion AiSignal AiSuggestionView AiSuggestionAction AiDecisionLink AiIncident AiSuppression AiAssistAuditLog MediaAsset FieldCheckTask ComplaintType Complaint ComplaintParty ComplaintLink ComplaintNote ComplaintContact ComplaintDecision OutcomeTemplate KnowledgeArticle ComplaintKnowledgeLink RunBook ReportIntake ComplaintAuditLog ComplaintOutbox BuyerRequirement LeadListingMatch LeadFollowUp Partner PartnerContact PartnerReview ShareProfile PartnerReferral ReferralConsent HandoffPacket HandoffAccessLog PartnerIncident ReferralAuditLog ReferralOutbox ServicePackage PaidServiceOrder PaymentTransaction GatewayEvent RefundCase PaymentAuditLog PaymentOutbox Role Permission RolePermission UserRoleAssignment UserPermissionGrant PermissionChangeRequest AuditEvent AuditSeal AuditGap AuditExport AccessIncident MonitoringServiceArea MonitoringPlan MonitoringSubscription MonitoringInterest OwnershipProofDocument MonitoringFieldTask MonitoringAuditLog MonitoringOutbox SiteVisit SiteVisitAuditLog SiteVisitIssue SiteVisitChangeRequest SiteVisitOutbox VerificationDecision VerificationNextAction User`.split(/\s+/)

describe('entities cover the project hub tables 1:1', () => {
  const tables = ENTITY_KEYS.map((k) => REGISTRY[k].meta.table).filter(Boolean)
  it('every Phase-1 hub table has exactly one entity', () => {
    const missing = HUB_PHASE1.filter((t) => !tables.includes(t))
    const dup = tables.filter((t, i) => tables.indexOf(t) !== i)
    expect({ missing, dup }).toEqual({ missing: [], dup: [] })
  })
  it('every entity names its hub table, or is a documented site-only entity', () => {
    const siteOnly = ENTITY_KEYS.filter((k) => !REGISTRY[k].meta.table)
    expect(siteOnly.sort()).toEqual(['analyticsEvent', 'appSetting', 'commissionPayout', 'commissionRule', 'completionItem', 'invite', 'notification', 'persona', 'roadmapItem', 'routingSetting', 'screen'])
  })
  it('entity keys match their meta keys', () => {
    for (const k of ENTITY_KEYS) expect(REGISTRY[k].meta.key).toBe(k)
  })
})
