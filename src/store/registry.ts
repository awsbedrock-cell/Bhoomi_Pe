/**
 * store/registry.ts — every entity mockup in src/data, keyed by entity key.
 * The platform importer reads the same list: one entry = one entity (model + rows + spec + rules).
 */
import type { EntityMeta, EntityRecord } from '../lib/entity'
import { accountMeta, accounts } from '../data/account'
import { aiSuggestionMeta, aiSuggestions } from '../data/aiSuggestion'
import { attributionClaimMeta, attributionClaims } from '../data/attributionClaim'
import { attributionDisputeMeta, attributionDisputes } from '../data/attributionDispute'
import { auditLogMeta, auditLogs } from '../data/auditLog'
import { boundaryGeometryMeta, boundaryGeometries } from '../data/boundaryGeometry'
import { brokerMeta, brokers } from '../data/broker'
import { brokerShareEventMeta, brokerShareEvents } from '../data/brokerShareEvent'
import { buyerLeadMeta, buyerLeads } from '../data/buyerLead'
import { buyerRequirementMeta, buyerRequirements } from '../data/buyerRequirement'
import { commissionPayoutMeta, commissionPayouts } from '../data/commissionPayout'
import { commissionRuleMeta, commissionRules } from '../data/commissionRule'
import { complaintMeta, complaints } from '../data/complaint'
import { dealMeta, deals } from '../data/deal'
import { demandSnapshotMeta, demandSnapshots } from '../data/demandSnapshot'
import { documentAccessRequestMeta, documentAccessRequests } from '../data/documentAccessRequest'
import { employeeMeta, employees } from '../data/employee'
import { fieldReportMeta, fieldReports } from '../data/fieldReport'
import { financingNeedMeta, financingNeeds } from '../data/financingNeed'
import { geographyMeta, geographies } from '../data/geography'
import { interestLeadMeta, interestLeads } from '../data/interestLead'
import { leadFollowUpMeta, leadFollowUps } from '../data/leadFollowUp'
import { listingMeta, listings } from '../data/listing'
import { listingDocumentMeta, listingDocuments } from '../data/listingDocument'
import { mediaAssetMeta, mediaAssets } from '../data/mediaAsset'
import { monitoringSubscriptionMeta, monitoringSubscriptions } from '../data/monitoringSubscription'
import { moreInfoRequestMeta, moreInfoRequests } from '../data/moreInfoRequest'
import { paidServiceOrderMeta, paidServiceOrders } from '../data/paidServiceOrder'
import { partnerMeta, partners } from '../data/partner'
import { partnerReferralMeta, partnerReferrals } from '../data/partnerReferral'
import { permissionChangeRequestMeta, permissionChangeRequests } from '../data/permissionChangeRequest'
import { personaMeta, personas } from '../data/persona'
import { refundCaseMeta, refundCases } from '../data/refundCase'
import { roadmapItemMeta, roadmapItems } from '../data/roadmapItem'
import { roleMeta, roles } from '../data/role'
import { savedListingMeta, savedListings } from '../data/savedListing'
import { sellerMeta, sellers } from '../data/seller'
import { servicePackageMeta, servicePackages } from '../data/servicePackage'
import { siteVisitMeta, siteVisits } from '../data/siteVisit'
import { transactionMilestoneMeta, transactionMilestones } from '../data/transactionMilestone'
import { trustContentMeta, trustContents } from '../data/trustContent'
import { verificationDecisionMeta, verificationDecisions } from '../data/verificationDecision'

export type RegistryEntry = { meta: EntityMeta; rows: EntityRecord[] }

export const REGISTRY = {
  account: { meta: accountMeta, rows: accounts as unknown as EntityRecord[] },
  aiSuggestion: { meta: aiSuggestionMeta, rows: aiSuggestions as unknown as EntityRecord[] },
  attributionClaim: { meta: attributionClaimMeta, rows: attributionClaims as unknown as EntityRecord[] },
  attributionDispute: { meta: attributionDisputeMeta, rows: attributionDisputes as unknown as EntityRecord[] },
  auditLog: { meta: auditLogMeta, rows: auditLogs as unknown as EntityRecord[] },
  boundaryGeometry: { meta: boundaryGeometryMeta, rows: boundaryGeometries as unknown as EntityRecord[] },
  broker: { meta: brokerMeta, rows: brokers as unknown as EntityRecord[] },
  brokerShareEvent: { meta: brokerShareEventMeta, rows: brokerShareEvents as unknown as EntityRecord[] },
  buyerLead: { meta: buyerLeadMeta, rows: buyerLeads as unknown as EntityRecord[] },
  buyerRequirement: { meta: buyerRequirementMeta, rows: buyerRequirements as unknown as EntityRecord[] },
  commissionPayout: { meta: commissionPayoutMeta, rows: commissionPayouts as unknown as EntityRecord[] },
  commissionRule: { meta: commissionRuleMeta, rows: commissionRules as unknown as EntityRecord[] },
  complaint: { meta: complaintMeta, rows: complaints as unknown as EntityRecord[] },
  deal: { meta: dealMeta, rows: deals as unknown as EntityRecord[] },
  demandSnapshot: { meta: demandSnapshotMeta, rows: demandSnapshots as unknown as EntityRecord[] },
  documentAccessRequest: { meta: documentAccessRequestMeta, rows: documentAccessRequests as unknown as EntityRecord[] },
  employee: { meta: employeeMeta, rows: employees as unknown as EntityRecord[] },
  fieldReport: { meta: fieldReportMeta, rows: fieldReports as unknown as EntityRecord[] },
  financingNeed: { meta: financingNeedMeta, rows: financingNeeds as unknown as EntityRecord[] },
  geography: { meta: geographyMeta, rows: geographies as unknown as EntityRecord[] },
  interestLead: { meta: interestLeadMeta, rows: interestLeads as unknown as EntityRecord[] },
  leadFollowUp: { meta: leadFollowUpMeta, rows: leadFollowUps as unknown as EntityRecord[] },
  listing: { meta: listingMeta, rows: listings as unknown as EntityRecord[] },
  listingDocument: { meta: listingDocumentMeta, rows: listingDocuments as unknown as EntityRecord[] },
  mediaAsset: { meta: mediaAssetMeta, rows: mediaAssets as unknown as EntityRecord[] },
  monitoringSubscription: { meta: monitoringSubscriptionMeta, rows: monitoringSubscriptions as unknown as EntityRecord[] },
  moreInfoRequest: { meta: moreInfoRequestMeta, rows: moreInfoRequests as unknown as EntityRecord[] },
  paidServiceOrder: { meta: paidServiceOrderMeta, rows: paidServiceOrders as unknown as EntityRecord[] },
  partner: { meta: partnerMeta, rows: partners as unknown as EntityRecord[] },
  partnerReferral: { meta: partnerReferralMeta, rows: partnerReferrals as unknown as EntityRecord[] },
  permissionChangeRequest: { meta: permissionChangeRequestMeta, rows: permissionChangeRequests as unknown as EntityRecord[] },
  persona: { meta: personaMeta, rows: personas as unknown as EntityRecord[] },
  refundCase: { meta: refundCaseMeta, rows: refundCases as unknown as EntityRecord[] },
  roadmapItem: { meta: roadmapItemMeta, rows: roadmapItems as unknown as EntityRecord[] },
  role: { meta: roleMeta, rows: roles as unknown as EntityRecord[] },
  savedListing: { meta: savedListingMeta, rows: savedListings as unknown as EntityRecord[] },
  seller: { meta: sellerMeta, rows: sellers as unknown as EntityRecord[] },
  servicePackage: { meta: servicePackageMeta, rows: servicePackages as unknown as EntityRecord[] },
  siteVisit: { meta: siteVisitMeta, rows: siteVisits as unknown as EntityRecord[] },
  transactionMilestone: { meta: transactionMilestoneMeta, rows: transactionMilestones as unknown as EntityRecord[] },
  trustContent: { meta: trustContentMeta, rows: trustContents as unknown as EntityRecord[] },
  verificationDecision: { meta: verificationDecisionMeta, rows: verificationDecisions as unknown as EntityRecord[] },
} satisfies Record<string, RegistryEntry>

export type EntityKey = keyof typeof REGISTRY

export const ENTITY_KEYS = Object.keys(REGISTRY) as EntityKey[]

export function metaOf(key: string): EntityMeta {
  const entry = (REGISTRY as Record<string, RegistryEntry>)[key]
  if (!entry) throw new Error(`Unknown entity: ${key}`)
  return entry.meta
}
