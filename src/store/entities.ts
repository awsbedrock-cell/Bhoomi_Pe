/** store/entities.ts — every entity of the site. Made by scripts/index-files.mjs; do not edit. */
import type { Entity } from '../lib/mock-api'
import { entity as accessIncident } from '../data/accessIncident'
import { entity as account } from '../data/account'
import { entity as aiAssistAuditLog } from '../data/aiAssistAuditLog'
import { entity as aiDecisionLink } from '../data/aiDecisionLink'
import { entity as aiGuardrail } from '../data/aiGuardrail'
import { entity as aiIncident } from '../data/aiIncident'
import { entity as aiSignal } from '../data/aiSignal'
import { entity as aiSuggestion } from '../data/aiSuggestion'
import { entity as aiSuggestionAction } from '../data/aiSuggestionAction'
import { entity as aiSuggestionView } from '../data/aiSuggestionView'
import { entity as aiSuppression } from '../data/aiSuppression'
import { entity as analyticsEvent } from '../data/analyticsEvent'
import { entity as appSetting } from '../data/appSetting'
import { entity as attributionAuditLog } from '../data/attributionAuditLog'
import { entity as attributionClaim } from '../data/attributionClaim'
import { entity as attributionDispute } from '../data/attributionDispute'
import { entity as attributionDisputeAuditLog } from '../data/attributionDisputeAuditLog'
import { entity as attributionDisputeClaim } from '../data/attributionDisputeClaim'
import { entity as auditExport } from '../data/auditExport'
import { entity as auditGap } from '../data/auditGap'
import { entity as auditLog } from '../data/auditLog'
import { entity as auditSeal } from '../data/auditSeal'
import { entity as boundaryGeometry } from '../data/boundaryGeometry'
import { entity as boundaryOverlapFlag } from '../data/boundaryOverlapFlag'
import { entity as broker } from '../data/broker'
import { entity as brokerKycAuditLog } from '../data/brokerKycAuditLog'
import { entity as brokerKycDocument } from '../data/brokerKycDocument'
import { entity as brokerShareClickEvent } from '../data/brokerShareClickEvent'
import { entity as brokerShareEvent } from '../data/brokerShareEvent'
import { entity as buyerLead } from '../data/buyerLead'
import { entity as buyerLeadRoutingEvent } from '../data/buyerLeadRoutingEvent'
import { entity as buyerRequirement } from '../data/buyerRequirement'
import { entity as buyerShareClickEvent } from '../data/buyerShareClickEvent'
import { entity as buyerShareEvent } from '../data/buyerShareEvent'
import { entity as commissionPayout } from '../data/commissionPayout'
import { entity as commissionRule } from '../data/commissionRule'
import { entity as complaint } from '../data/complaint'
import { entity as complaintAuditLog } from '../data/complaintAuditLog'
import { entity as complaintContact } from '../data/complaintContact'
import { entity as complaintDecision } from '../data/complaintDecision'
import { entity as complaintKnowledgeLink } from '../data/complaintKnowledgeLink'
import { entity as complaintLink } from '../data/complaintLink'
import { entity as complaintNote } from '../data/complaintNote'
import { entity as complaintOutbox } from '../data/complaintOutbox'
import { entity as complaintParty } from '../data/complaintParty'
import { entity as complaintType } from '../data/complaintType'
import { entity as completionItem } from '../data/completionItem'
import { entity as deal } from '../data/deal'
import { entity as dealAuditLog } from '../data/dealAuditLog'
import { entity as demandSnapshot } from '../data/demandSnapshot'
import { entity as documentAccessAuditLog } from '../data/documentAccessAuditLog'
import { entity as documentAccessRequest } from '../data/documentAccessRequest'
import { entity as documentAuditLog } from '../data/documentAuditLog'
import { entity as documentDeliveryEvent } from '../data/documentDeliveryEvent'
import { entity as documentSharingRule } from '../data/documentSharingRule'
import { entity as documentSummary } from '../data/documentSummary'
import { entity as employee } from '../data/employee'
import { entity as encroachmentAlert } from '../data/encroachmentAlert'
import { entity as fieldCheckTask } from '../data/fieldCheckTask'
import { entity as fieldReport } from '../data/fieldReport'
import { entity as fieldReportPhoto } from '../data/fieldReportPhoto'
import { entity as financingNeed } from '../data/financingNeed'
import { entity as gateCheckOverride } from '../data/gateCheckOverride'
import { entity as gatewayEvent } from '../data/gatewayEvent'
import { entity as geography } from '../data/geography'
import { entity as handoffAccessLog } from '../data/handoffAccessLog'
import { entity as handoffPacket } from '../data/handoffPacket'
import { entity as interestLead } from '../data/interestLead'
import { entity as invite } from '../data/invite'
import { entity as knowledgeArticle } from '../data/knowledgeArticle'
import { entity as kycReview } from '../data/kycReview'
import { entity as landmarkCache } from '../data/landmarkCache'
import { entity as leadFollowUp } from '../data/leadFollowUp'
import { entity as leadListingMatch } from '../data/leadListingMatch'
import { entity as listing } from '../data/listing'
import { entity as listingDocument } from '../data/listingDocument'
import { entity as listingImpressionEvent } from '../data/listingImpressionEvent'
import { entity as listingMedia } from '../data/listingMedia'
import { entity as mapInteractionEvent } from '../data/mapInteractionEvent'
import { entity as mediaAsset } from '../data/mediaAsset'
import { entity as milestoneBlocker } from '../data/milestoneBlocker'
import { entity as milestoneGateCheck } from '../data/milestoneGateCheck'
import { entity as milestoneTransitionLog } from '../data/milestoneTransitionLog'
import { entity as monitoringAuditLog } from '../data/monitoringAuditLog'
import { entity as monitoringFieldTask } from '../data/monitoringFieldTask'
import { entity as monitoringInterest } from '../data/monitoringInterest'
import { entity as monitoringOutbox } from '../data/monitoringOutbox'
import { entity as monitoringPlan } from '../data/monitoringPlan'
import { entity as monitoringServiceArea } from '../data/monitoringServiceArea'
import { entity as monitoringSubscription } from '../data/monitoringSubscription'
import { entity as moreInfoRequest } from '../data/moreInfoRequest'
import { entity as moreInfoResponse } from '../data/moreInfoResponse'
import { entity as notification } from '../data/notification'
import { entity as notifySubscription } from '../data/notifySubscription'
import { entity as outcomeTemplate } from '../data/outcomeTemplate'
import { entity as ownershipProofDocument } from '../data/ownershipProofDocument'
import { entity as paidServiceOrder } from '../data/paidServiceOrder'
import { entity as partner } from '../data/partner'
import { entity as partnerContact } from '../data/partnerContact'
import { entity as partnerIncident } from '../data/partnerIncident'
import { entity as partnerReferral } from '../data/partnerReferral'
import { entity as partnerReview } from '../data/partnerReview'
import { entity as paymentAuditLog } from '../data/paymentAuditLog'
import { entity as paymentOutbox } from '../data/paymentOutbox'
import { entity as paymentTransaction } from '../data/paymentTransaction'
import { entity as permission } from '../data/permission'
import { entity as permissionChangeRequest } from '../data/permissionChangeRequest'
import { entity as persona } from '../data/persona'
import { entity as recheckRequest } from '../data/recheckRequest'
import { entity as referralAuditLog } from '../data/referralAuditLog'
import { entity as referralConsent } from '../data/referralConsent'
import { entity as referralOutbox } from '../data/referralOutbox'
import { entity as refundCase } from '../data/refundCase'
import { entity as reportIntake } from '../data/reportIntake'
import { entity as roadmapItem } from '../data/roadmapItem'
import { entity as role } from '../data/role'
import { entity as rolePermission } from '../data/rolePermission'
import { entity as routingSetting } from '../data/routingSetting'
import { entity as runBook } from '../data/runBook'
import { entity as savedListing } from '../data/savedListing'
import { entity as screen } from '../data/screen'
import { entity as searchEvent } from '../data/searchEvent'
import { entity as seller } from '../data/seller'
import { entity as servicePackage } from '../data/servicePackage'
import { entity as siteVisit } from '../data/siteVisit'
import { entity as siteVisitAuditLog } from '../data/siteVisitAuditLog'
import { entity as siteVisitChangeRequest } from '../data/siteVisitChangeRequest'
import { entity as siteVisitIssue } from '../data/siteVisitIssue'
import { entity as siteVisitOutbox } from '../data/siteVisitOutbox'
import { entity as transactionMilestone } from '../data/transactionMilestone'
import { entity as trustContent } from '../data/trustContent'
import { entity as trustContentAuditLog } from '../data/trustContentAuditLog'
import { entity as userPermissionGrant } from '../data/userPermissionGrant'
import { entity as verificationDecision } from '../data/verificationDecision'
import { entity as verificationNextAction } from '../data/verificationNextAction'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const entities: Record<string, Entity<any>> = {
  accessIncident,
  account,
  aiAssistAuditLog,
  aiDecisionLink,
  aiGuardrail,
  aiIncident,
  aiSignal,
  aiSuggestion,
  aiSuggestionAction,
  aiSuggestionView,
  aiSuppression,
  analyticsEvent,
  appSetting,
  attributionAuditLog,
  attributionClaim,
  attributionDispute,
  attributionDisputeAuditLog,
  attributionDisputeClaim,
  auditExport,
  auditGap,
  auditLog,
  auditSeal,
  boundaryGeometry,
  boundaryOverlapFlag,
  broker,
  brokerKycAuditLog,
  brokerKycDocument,
  brokerShareClickEvent,
  brokerShareEvent,
  buyerLead,
  buyerLeadRoutingEvent,
  buyerRequirement,
  buyerShareClickEvent,
  buyerShareEvent,
  commissionPayout,
  commissionRule,
  complaint,
  complaintAuditLog,
  complaintContact,
  complaintDecision,
  complaintKnowledgeLink,
  complaintLink,
  complaintNote,
  complaintOutbox,
  complaintParty,
  complaintType,
  completionItem,
  deal,
  dealAuditLog,
  demandSnapshot,
  documentAccessAuditLog,
  documentAccessRequest,
  documentAuditLog,
  documentDeliveryEvent,
  documentSharingRule,
  documentSummary,
  employee,
  encroachmentAlert,
  fieldCheckTask,
  fieldReport,
  fieldReportPhoto,
  financingNeed,
  gateCheckOverride,
  gatewayEvent,
  geography,
  handoffAccessLog,
  handoffPacket,
  interestLead,
  invite,
  knowledgeArticle,
  kycReview,
  landmarkCache,
  leadFollowUp,
  leadListingMatch,
  listing,
  listingDocument,
  listingImpressionEvent,
  listingMedia,
  mapInteractionEvent,
  mediaAsset,
  milestoneBlocker,
  milestoneGateCheck,
  milestoneTransitionLog,
  monitoringAuditLog,
  monitoringFieldTask,
  monitoringInterest,
  monitoringOutbox,
  monitoringPlan,
  monitoringServiceArea,
  monitoringSubscription,
  moreInfoRequest,
  moreInfoResponse,
  notification,
  notifySubscription,
  outcomeTemplate,
  ownershipProofDocument,
  paidServiceOrder,
  partner,
  partnerContact,
  partnerIncident,
  partnerReferral,
  partnerReview,
  paymentAuditLog,
  paymentOutbox,
  paymentTransaction,
  permission,
  permissionChangeRequest,
  persona,
  recheckRequest,
  referralAuditLog,
  referralConsent,
  referralOutbox,
  refundCase,
  reportIntake,
  roadmapItem,
  role,
  rolePermission,
  routingSetting,
  runBook,
  savedListing,
  screen,
  searchEvent,
  seller,
  servicePackage,
  siteVisit,
  siteVisitAuditLog,
  siteVisitChangeRequest,
  siteVisitIssue,
  siteVisitOutbox,
  transactionMilestone,
  trustContent,
  trustContentAuditLog,
  userPermissionGrant,
  verificationDecision,
  verificationNextAction,
}
