// SAHAYAK Core Domain Models (conforming strictly to SYSTEM.md specifications)

export type UserRole = "citizen" | "csc_operator" | "admin";

export interface User {
  id: string;
  name: string;
  identifier: string; // phone / email / username
  role: UserRole;
  createdAt: string;
  disabledAt?: string | null;
}

export type FactProvenance =
  | "citizen_entered"
  | "self_reported_estimate"
  | "document_extracted"
  | "citizen_reviewed"
  | "officially_verified"
  | "admin_corrected";

export type VerificationStatus =
  | "unverified"
  | "reviewed_by_citizen"
  | "verified_by_authorized_source"
  | "expired"
  | "conflicting";

export interface ProfileFact {
  id: string;
  profileId: string;
  key: string; // e.g. "age", "state", "annual_income", "land_holding_hectares", "occupation", "gender", "category"
  value: any;
  valueType: "string" | "number" | "boolean" | "range" | "array";
  provenance: FactProvenance;
  verificationStatus: VerificationStatus;
  sourceDocumentId?: string | null;
  collectedAt: string;
  lastConfirmedAt: string;
  expiresAt?: string | null;
  purpose: string;
}

export interface CitizenProfile {
  id: string;
  ownerUserId: string;
  displayLabel: string;
  preferredLanguage: "en" | "hi";
  themePreference: "light" | "dark" | "system";
  isHouseholdHead: boolean;
  facts: Record<string, ProfileFact>;
  createdAt: string;
  updatedAt: string;
}

export interface HouseholdMember {
  id: string;
  householdId: string;
  profileId: string;
  relationshipLabel: "self" | "spouse" | "parent" | "child" | "dependent";
  fullName: string;
  consentState: "granted" | "pending" | "revoked";
  consentNoticeVersion: string;
  consentRecordedAt: string;
}

export interface Household {
  id: string;
  ownerUserId: string;
  label: string;
  members: HouseholdMember[];
  createdAt: string;
}

export interface ConsentRecord {
  id: string;
  subjectProfileId: string;
  actorUserId: string;
  purpose: "profile_storage" | "document_storage" | "voice_processing" | "household_assistance" | "application_tracking";
  scope: string;
  language: "en" | "hi";
  noticeVersion: string;
  grantedAt: string;
  revokedAt?: string | null;
  captureMethod: "explicit_checkbox" | "kiosk_assisted_confirmation";
}

export type DocumentType =
  | "aadhaar_card"
  | "pan_card"
  | "income_certificate"
  | "caste_certificate"
  | "domicile_certificate"
  | "bank_passbook"
  | "ration_card"
  | "land_record"
  | "disability_certificate"
  | "educational_certificate"
  | "other";

export interface DocumentRecord {
  id: string;
  profileId: string;
  documentType: DocumentType;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  expiresAt?: string | null;
  extractionState: "pending" | "extracted" | "failed" | "none";
  reviewState: "pending_review" | "reviewed_by_citizen" | "rejected";
  extractedData?: Record<string, any>;
  storageKey: string;
}

export type JurisdictionType = "central" | "state" | "ut";

export interface SchemeSource {
  id: string;
  schemeId: string;
  sourceTitle: string;
  publisher: string;
  officialUrl: string;
  sourceType: "gazette" | "portal" | "guidelines" | "press_release";
  publicationDate?: string;
  checkedAt: string;
  checkedBy: string;
  verificationNotes: string;
  active: boolean;
}

export type ConditionOperator =
  | "equals"
  | "not_equals"
  | "in"
  | "numeric_gte"
  | "numeric_lte"
  | "numeric_between"
  | "income_below"
  | "age_at_least"
  | "age_at_most"
  | "is_true"
  | "is_false"
  | "document_present";

export interface EligibilityCondition {
  conditionId: string;
  subjectScope: "individual" | "household";
  factKey: string;
  operator: ConditionOperator;
  expectedValue: any;
  mandatory: boolean;
  requiredProvenance?: FactProvenance[];
  explanationEn: string;
  explanationHi: string;
  officialReference: string;
}

export interface SchemeRuleVersion {
  id: string;
  schemeId: string;
  versionNumber: number;
  conditions: EligibilityCondition[];
  verificationState: "draft" | "peer_review" | "approved" | "active" | "retired";
  sourceSnapshotRefs: string[];
  lastVerifiedAt: string;
  draftedBy: string;
  reviewedBy: string;
  approvedBy: string;
  approvedAt: string;
  changeSummary: string;
  supersedesVersionId?: string | null;
}

export interface Scheme {
  id: string;
  stableSchemeKey: string;
  nameEn: string;
  nameHi: string;
  shortDescriptionEn: string;
  shortDescriptionHi: string;
  benefitSummaryEn: string;
  benefitSummaryHi: string;
  category:
    | "agriculture"
    | "housing"
    | "health"
    | "social_welfare"
    | "women_empowerment"
    | "education"
    | "employment"
    | "rural_development"
    | "food_and_nutrition"
    | "disability_support"
    | "financial_assistance"
    | "skill_development";
  jurisdictionType: JurisdictionType;
  jurisdictionCode: string; // e.g. "IN" for central, "MP" for Madhya Pradesh
  officialInfoUrl: string;
  officialApplicationUrl: string;
  activeRuleVersionId: string;
  requiredDocuments: DocumentType[];
  applicationRouteDescriptionEn: string;
  applicationRouteDescriptionHi: string;
  lifecycleState: "active" | "updating" | "archived";
}

export type EligibilityOutcome =
  | "likely_eligible"
  | "likely_not_eligible"
  | "needs_more_information"
  | "rules_need_verification";

export interface ConditionEvaluationResult {
  conditionId: string;
  result: "pass" | "fail" | "unknown" | "not_applicable";
  factKeyUsed: string;
  providedValue: any;
  provenance?: FactProvenance;
  explanationEn: string;
  explanationHi: string;
  officialReference: string;
  isMandatory: boolean;
}

export interface EligibilityAssessment {
  id: string;
  profileId: string;
  schemeId: string;
  ruleVersionId: string;
  outcome: EligibilityOutcome;
  conditionResults: ConditionEvaluationResult[];
  missingFactKeys: string[];
  evaluatedAt: string;
  ruleVersionNumber: number;
  lastVerifiedDate: string;
  sourceUrl: string;
}

export type ApplicationStage =
  | "profile_completed"
  | "documents_prepared"
  | "application_drafted"
  | "citizen_verified"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected";

export type StatusSource =
  | "official_api"
  | "official_portal_checked_by_user"
  | "citizen_reported"
  | "staff_assisted";

export interface ApplicationTimelineEvent {
  id: string;
  applicationId: string;
  stage: ApplicationStage;
  titleEn: string;
  titleHi: string;
  noteEn: string;
  noteHi: string;
  statusSource: StatusSource;
  eventAt: string;
  recordedBy: string;
  sourceReferenceUrl?: string;
}

export interface ApplicationRecord {
  id: string;
  profileId: string;
  schemeId: string;
  schemeNameEn: string;
  schemeNameHi: string;
  ruleVersionId: string;
  referenceNumber: string; // masked in UI, e.g. "PMK-***942"
  currentStage: ApplicationStage;
  currentStatusSource: StatusSource;
  appliedAt: string;
  lastUpdatedAt: string;
  officialStatusUrl?: string;
  mappedFieldValues: Record<string, any>;
  manualFieldValues: Record<string, any>;
  timeline: ApplicationTimelineEvent[];
}

export interface SchemeUpdateProposal {
  id: string;
  schemeId: string;
  sourceUrl: string;
  detectedAt: string;
  sourceTitle: string;
  changeType: "income_limit_update" | "document_added" | "deadline_extended" | "age_criterion_change";
  summaryEn: string;
  summaryHi: string;
  oldRuleSnapshotJson: any;
  proposedRuleSnapshotJson: any;
  status: "pending_review" | "approved" | "rejected";
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewNotes?: string;
}

export interface AdminAuditEvent {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  objectType: string;
  objectId: string;
  details: string;
  timestamp: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  titleEn: string;
  titleHi: string;
  messageEn: string;
  messageHi: string;
  type: "scheme_update" | "application_status" | "document_reminder" | "rule_change";
  read: boolean;
  createdAt: string;
  linkUrl?: string;
}
