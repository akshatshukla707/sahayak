import fs from "fs";
import path from "path";
import { randomUUID } from "node:crypto";
import {
  User,
  CitizenProfile,
  ProfileFact,
  Household,
  HouseholdMember,
  ConsentRecord,
  DocumentRecord,
  Scheme,
  SchemeSource,
  SchemeRuleVersion,
  EligibilityAssessment,
  ApplicationRecord,
  SchemeUpdateProposal,
  AdminAuditEvent,
  NotificationRecord,
} from "./models";
import {
  initialSchemes,
  initialSources,
  initialRuleVersions,
  initialUpdateProposals,
} from "./seedData";
import { generateCentralSchemes, generateMadhyaPradeshSchemes } from "./schemesData";

export interface CitizenCredential {
  userId: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}
interface CitizenSession { userId: string; expiresAt: number; }
interface SahayakStoreData {
  credentials: Record<string, CitizenCredential>;
  citizenSessions: Record<string, CitizenSession>;
  users: Record<string, User>;
  profiles: Record<string, CitizenProfile>;
  households: Record<string, Household>;
  consents: Record<string, ConsentRecord>;
  documents: Record<string, DocumentRecord>;
  schemes: Record<string, Scheme>;
  sources: Record<string, SchemeSource>;
  ruleVersions: Record<string, SchemeRuleVersion>;
  assessments: Record<string, EligibilityAssessment>;
  applications: Record<string, ApplicationRecord>;
  updateProposals: Record<string, SchemeUpdateProposal>;
  auditEvents: AdminAuditEvent[];
  notifications: Record<string, NotificationRecord>;
  ingestionStaging: Record<string, any>;
}

// Default demonstration synthetic citizen (Ram Sevak - Farmer in MP)
const demoUserId = "usr_demo_citizen";
const demoProfileId = "prof_demo_citizen";
const demoHouseholdId = "hh_demo_family";

function getInitialStore(): SahayakStoreData {
  const schemesMap: Record<string, Scheme> = {};
  initialSchemes.forEach((s) => (schemesMap[s.id] = s));

  const sourcesMap: Record<string, SchemeSource> = {};
  initialSources.forEach((s) => (sourcesMap[s.id] = s));

  const rulesMap: Record<string, SchemeRuleVersion> = {};
  initialRuleVersions.forEach((r) => (rulesMap[r.id] = r));

  const proposalsMap: Record<string, SchemeUpdateProposal> = {};
  initialUpdateProposals.forEach((p) => (proposalsMap[p.id] = p));

  // Merge verified Central and Madhya Pradesh schemes (100+ total)
  try {
    const central = generateCentralSchemes();
    const mp = generateMadhyaPradeshSchemes();
    // The repository contains an older five-scheme seed and a newer generated
    // catalogue. Keep one canonical record per stable scheme key. The legacy
    // records contain the richer demo rule versions and are intentionally
    // preferred when both versions exist.
    const existingKeys = new Set(Object.values(schemesMap).map((s) => s.stableSchemeKey));
    [...central.schemes, ...mp.schemes].forEach((s) => {
      if (schemesMap[s.id] || existingKeys.has(s.stableSchemeKey)) return;
      schemesMap[s.id] = s;
      existingKeys.add(s.stableSchemeKey);
    });
    [...central.sources, ...mp.sources].forEach((src) => {
      const scheme = schemesMap[src.schemeId];
      if (scheme && scheme.stableSchemeKey === src.schemeId) return;
      if (!sourcesMap[src.id] && schemesMap[src.schemeId]) sourcesMap[src.id] = src;
    });
    [...central.rules, ...mp.rules].forEach((r) => {
      if (schemesMap[r.schemeId] && !rulesMap[r.id]) rulesMap[r.id] = r;
    });
  } catch (err) {
    console.error("Error seeding schemesData into getInitialStore:", err);
  }

  const demoUser: User = {
    id: demoUserId,
    name: "Ram Sevak Patel",
    identifier: "+91 98765 43210",
    role: "citizen",
    createdAt: "2026-10-01T10:00:00Z",
  };

  const demoFacts: Record<string, ProfileFact> = {
    age: {
      id: "f_age",
      profileId: demoProfileId,
      key: "age",
      value: 46,
      valueType: "number",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    gender: {
      id: "f_gender",
      profileId: demoProfileId,
      key: "gender",
      value: "male",
      valueType: "string",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    state: {
      id: "f_state",
      profileId: demoProfileId,
      key: "state",
      value: "Madhya Pradesh",
      valueType: "string",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    district: {
      id: "f_district",
      profileId: demoProfileId,
      key: "district",
      value: "Sehore",
      valueType: "string",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    residence_type: {
      id: "f_residence",
      profileId: demoProfileId,
      key: "residence_type",
      value: "rural",
      valueType: "string",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    occupation: {
      id: "f_occupation",
      profileId: demoProfileId,
      key: "occupation",
      value: "farmer",
      valueType: "string",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    owns_cultivable_land: {
      id: "f_land_own",
      profileId: demoProfileId,
      key: "owns_cultivable_land",
      value: true,
      valueType: "boolean",
      provenance: "document_extracted",
      verificationStatus: "reviewed_by_citizen",
      sourceDocumentId: "doc_land_patel",
      collectedAt: "2026-10-05T12:00:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    land_holding_acres: {
      id: "f_land_acres",
      profileId: demoProfileId,
      key: "land_holding_acres",
      value: 2.5,
      valueType: "number",
      provenance: "document_extracted",
      verificationStatus: "reviewed_by_citizen",
      sourceDocumentId: "doc_land_patel",
      collectedAt: "2026-10-05T12:00:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    annual_income: {
      id: "f_income",
      profileId: demoProfileId,
      key: "annual_income",
      value: 95000,
      valueType: "number",
      provenance: "self_reported_estimate",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    is_taxpayer: {
      id: "f_taxpayer",
      profileId: demoProfileId,
      key: "is_taxpayer",
      value: false,
      valueType: "boolean",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    housing_type: {
      id: "f_housing",
      profileId: demoProfileId,
      key: "housing_type",
      value: "kutcha",
      valueType: "string",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    owns_pucca_house: {
      id: "f_pucca",
      profileId: demoProfileId,
      key: "owns_pucca_house",
      value: false,
      valueType: "boolean",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    has_ration_card: {
      id: "f_ration",
      profileId: demoProfileId,
      key: "has_ration_card",
      value: true,
      valueType: "boolean",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-01T10:05:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
  };

  const demoProfile: CitizenProfile = {
    id: demoProfileId,
    ownerUserId: demoUserId,
    displayLabel: "Ram Sevak Patel (Self)",
    preferredLanguage: "hi",
    themePreference: "system",
    isHouseholdHead: true,
    facts: demoFacts,
    createdAt: "2026-10-01T10:00:00Z",
    updatedAt: "2026-10-25T11:00:00Z",
  };

  // Spouse profile (Sunita Patel - 38 years, eligible for MP Ladli Behna Yojana!)
  const spouseProfileId = "prof_sunita_patel";
  const spouseFacts: Record<string, ProfileFact> = {
    age: {
      id: "f_sp_age",
      profileId: spouseProfileId,
      key: "age",
      value: 38,
      valueType: "number",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-05T10:00:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    gender: {
      id: "f_sp_gender",
      profileId: spouseProfileId,
      key: "gender",
      value: "female",
      valueType: "string",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-05T10:00:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    state: {
      id: "f_sp_state",
      profileId: spouseProfileId,
      key: "state",
      value: "Madhya Pradesh",
      valueType: "string",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-05T10:00:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    annual_income: {
      id: "f_sp_income",
      profileId: spouseProfileId,
      key: "annual_income",
      value: 95000,
      valueType: "number",
      provenance: "self_reported_estimate",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-05T10:00:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    land_holding_acres: {
      id: "f_sp_land",
      profileId: spouseProfileId,
      key: "land_holding_acres",
      value: 2.5,
      valueType: "number",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-05T10:00:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
    is_taxpayer: {
      id: "f_sp_tax",
      profileId: spouseProfileId,
      key: "is_taxpayer",
      value: false,
      valueType: "boolean",
      provenance: "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
      collectedAt: "2026-10-05T10:00:00Z",
      lastConfirmedAt: "2026-10-25T11:00:00Z",
      purpose: "eligibility_assessment",
    },
  };

  const spouseProfile: CitizenProfile = {
    id: spouseProfileId,
    ownerUserId: demoUserId,
    displayLabel: "Sunita Patel (Spouse)",
    preferredLanguage: "hi",
    themePreference: "system",
    isHouseholdHead: false,
    facts: spouseFacts,
    createdAt: "2026-10-05T10:00:00Z",
    updatedAt: "2026-10-25T11:00:00Z",
  };

  const demoHousehold: Household = {
    id: demoHouseholdId,
    ownerUserId: demoUserId,
    label: "Patel Household (Sehore, MP)",
    createdAt: "2026-10-01T10:00:00Z",
    members: [
      {
        id: "mem_head",
        householdId: demoHouseholdId,
        profileId: demoProfileId,
        relationshipLabel: "self",
        fullName: "Ram Sevak Patel",
        consentState: "granted",
        consentNoticeVersion: "v2026.1",
        consentRecordedAt: "2026-10-01T10:00:00Z",
      },
      {
        id: "mem_spouse",
        householdId: demoHouseholdId,
        profileId: spouseProfileId,
        relationshipLabel: "spouse",
        fullName: "Sunita Patel",
        consentState: "granted",
        consentNoticeVersion: "v2026.1",
        consentRecordedAt: "2026-10-05T10:00:00Z",
      },
    ],
  };

  const demoConsent: ConsentRecord = {
    id: "con_patel_1",
    subjectProfileId: demoProfileId,
    actorUserId: demoUserId,
    purpose: "profile_storage",
    scope: "scheme_discovery_and_application_assistance",
    language: "hi",
    noticeVersion: "v2026.1",
    grantedAt: "2026-10-01T10:00:00Z",
    captureMethod: "explicit_checkbox",
  };

  const demoDocuments: Record<string, DocumentRecord> = {
    doc_land_patel: {
      id: "doc_land_patel",
      profileId: demoProfileId,
      documentType: "land_record",
      originalFilename: "Khasra_Khatoni_Sehore_1402.pdf",
      mimeType: "application/pdf",
      sizeBytes: 245000,
      uploadedAt: "2026-10-05T12:00:00Z",
      extractionState: "extracted",
      reviewState: "reviewed_by_citizen",
      storageKey: "vault/demo/Khasra_Khatoni_Sehore_1402.pdf",
      extractedData: {
        landholderName: "Ram Sevak Patel",
        khasraNumber: "142/2",
        areaHectares: 1.01,
        areaAcres: 2.5,
        district: "Sehore",
        state: "Madhya Pradesh",
      },
    },
    doc_bank_patel: {
      id: "doc_bank_patel",
      profileId: demoProfileId,
      documentType: "bank_passbook",
      originalFilename: "SBI_Passbook_FrontPage.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 312000,
      uploadedAt: "2026-10-06T14:30:00Z",
      extractionState: "extracted",
      reviewState: "reviewed_by_citizen",
      storageKey: "vault/demo/SBI_Passbook_FrontPage.jpg",
      extractedData: {
        accountHolderName: "Ram Sevak Patel",
        bankName: "State Bank of India",
        branch: "Ashta, Sehore",
        ifscCode: "SBIN0001234",
        accountNumberMasked: "XXXXXX7890",
        dbtEnabled: true,
      },
    },
  };

  const demoApplication: ApplicationRecord = {
    id: "app_pmk_2026_01",
    profileId: demoProfileId,
    schemeId: "scheme_pm_kisan",
    schemeNameEn: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    schemeNameHi: "पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)",
    ruleVersionId: "rule_pm_kisan_v2",
    referenceNumber: "PMK-***842",
    currentStage: "under_review",
    currentStatusSource: "official_portal_checked_by_user",
    appliedAt: "2026-10-18T11:20:00Z",
    lastUpdatedAt: "2026-10-26T09:15:00Z",
    officialStatusUrl: "https://pmkisan.gov.in/BeneficiaryStatus_New.aspx",
    mappedFieldValues: {
      farmerName: "Ram Sevak Patel",
      gender: "Male",
      state: "Madhya Pradesh",
      district: "Sehore",
      subDistrict: "Ashta",
      village: "Kothri",
      khasraNumber: "142/2",
      landAreaAcres: 2.5,
    },
    manualFieldValues: {
      aadhaarConsentConfirmed: true,
      bankAccountType: "Savings",
    },
    timeline: [
      {
        id: "ev_1",
        applicationId: "app_pmk_2026_01",
        stage: "profile_completed",
        titleEn: "Citizen Profile Completed",
        titleHi: "नागरिक प्रोफ़ाइल पूर्ण हुई",
        noteEn: "Verified personal, farming, and landholding facts.",
        noteHi: "व्यक्तिगत, कृषि एवं भूमि विवरण की पुष्टि की गई।",
        statusSource: "citizen_reported",
        eventAt: "2026-10-18T10:00:00Z",
        recordedBy: "Ram Sevak Patel",
      },
      {
        id: "ev_2",
        applicationId: "app_pmk_2026_01",
        stage: "documents_prepared",
        titleEn: "Supporting Documents Verified",
        titleHi: "आवश्यक दस्तावेज़ तैयार किए गए",
        noteEn: "Khasra land record and bank passbook attached and confirmed.",
        noteHi: "खसरा भूमि अभिलेख एवं बैंक पासबुक संलग्न की गई।",
        statusSource: "citizen_reported",
        eventAt: "2026-10-18T10:30:00Z",
        recordedBy: "Ram Sevak Patel",
      },
      {
        id: "ev_3",
        applicationId: "app_pmk_2026_01",
        stage: "application_drafted",
        titleEn: "Application Form Pre-filled via SAHAYAK Agent",
        titleHi: "सहायक एजेंट द्वारा आवेदन फॉर्म प्री-फिल किया गया",
        noteEn: "Automated mapping to PM-KISAN Farmer Corner fields completed.",
        noteHi: "पीएम-किसान फार्मर कॉर्नर फ़ील्ड्स में जानकारी स्वतः भरी गई।",
        statusSource: "staff_assisted",
        eventAt: "2026-10-18T11:00:00Z",
        recordedBy: "SAHAYAK Application Agent",
      },
      {
        id: "ev_4",
        applicationId: "app_pmk_2026_01",
        stage: "citizen_verified",
        titleEn: "Citizen Field-by-Field Review and Consent",
        titleHi: "नागरिक द्वारा सभी फ़ील्ड्स की समीक्षा एवं स्व-घोषणा",
        noteEn: "Citizen verified all 8 fields and signed self-declaration.",
        noteHi: "नागरिक ने सभी 8 फ़ील्ड्स की जांच की और स्व-घोषणा स्वीकार की।",
        statusSource: "citizen_reported",
        eventAt: "2026-10-18T11:15:00Z",
        recordedBy: "Ram Sevak Patel",
      },
      {
        id: "ev_5",
        applicationId: "app_pmk_2026_01",
        stage: "submitted",
        titleEn: "Submitted to PM-KISAN Official Portal",
        titleHi: "पीएम-किसान आधिकारिक पोर्टल पर जमा किया गया",
        noteEn: "Reference acknowledgement number PMK-***842 generated.",
        noteHi: "पावती संदर्भ संख्या PMK-***842 उत्पन्न हुई।",
        statusSource: "official_portal_checked_by_user",
        eventAt: "2026-10-18T11:20:00Z",
        recordedBy: "Ram Sevak Patel",
        sourceReferenceUrl: "https://pmkisan.gov.in/",
      },
      {
        id: "ev_6",
        applicationId: "app_pmk_2026_01",
        stage: "under_review",
        titleEn: "State/District Level Patwari Verification In Progress",
        titleHi: "जिला/तहसील स्तर पर पटवारी एवं राजस्व सत्यापन जारी",
        noteEn: "Portal shows status: 'Pending for verification by Sub-District/Block Officer'.",
        noteHi: "पोर्टल स्थिति: 'तहसील/ब्लॉक स्तर पर सत्यापन हेतु लंबित'।",
        statusSource: "official_portal_checked_by_user",
        eventAt: "2026-10-26T09:15:00Z",
        recordedBy: "Ram Sevak Patel",
        sourceReferenceUrl: "https://pmkisan.gov.in/BeneficiaryStatus_New.aspx",
      },
    ],
  };

  const demoAudit: AdminAuditEvent[] = [
    {
      id: "aud_01",
      actorId: "usr_admin_1",
      actorRole: "admin",
      action: "RULE_VERSION_ACTIVATE",
      objectType: "SchemeRuleVersion",
      objectId: "rule_pm_kisan_v2",
      details: "Approved and activated revised PM-KISAN eligibility rule version 2.",
      timestamp: "2026-10-16T11:00:00Z",
    },
    {
      id: "aud_02",
      actorId: "sys_source_monitor",
      actorRole: "system",
      action: "SOURCE_CHANGE_DETECTED",
      objectType: "SchemeSource",
      objectId: "src_pm_kisan_1",
      details: "Detected content alteration on official PM-KISAN operational portal; generated update proposal prop_pm_kisan_2026_1.",
      timestamp: "2026-10-28T09:30:00Z",
    },
  ];

  const demoNotification: NotificationRecord = {
    id: "notif_01",
    userId: demoUserId,
    titleEn: "PM-KISAN Status Update Checked",
    titleHi: "पीएम-किसान आवेदन स्थिति अपडेट",
    messageEn: "Your application PMK-***842 is currently under review by Block Revenue Officer. No further document required at this stage.",
    messageHi: "आपका आवेदन PMK-***842 वर्तमान में ब्लॉक राजस्व अधिकारी के समक्ष समीक्षाधीन है। अभी किसी अतिरिक्त दस्तावेज़ की आवश्यकता नहीं है।",
    type: "application_status",
    read: false,
    createdAt: "2026-10-26T09:30:00Z",
    linkUrl: "/applications",
  };

  return {
    users: { [demoUser.id]: demoUser },
    profiles: { [demoProfile.id]: demoProfile, [spouseProfile.id]: spouseProfile },
    households: { [demoHousehold.id]: demoHousehold },
    consents: { [demoConsent.id]: demoConsent },
    documents: demoDocuments,
    schemes: schemesMap,
    sources: sourcesMap,
    ruleVersions: rulesMap,
    assessments: {},
    applications: { [demoApplication.id]: demoApplication },
    updateProposals: proposalsMap,
    auditEvents: demoAudit,
    notifications: { [demoNotification.id]: demoNotification },
    ingestionStaging: {},
    credentials: {},
    citizenSessions: {},
  };
}

class SahayakStore {
  private data: SahayakStoreData;
  private filePath: string;

  constructor() {
    const configuredPath = process.env.DATA_STORE_PATH || path.join("data", "sahayak_store.json");
    this.filePath = path.resolve(/* turbopackIgnore: true */ process.cwd(), configuredPath);
    this.data = this.load();
  }

  private load(): SahayakStoreData {
    let data: SahayakStoreData;
    let mutated = false;
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, "utf-8");
        data = JSON.parse(raw);
      } else {
        data = getInitialStore();
        this.save(data);
        return data;
      }
    } catch (e) {
      // Never replace existing citizen data with demonstration records on a read error.
      throw new Error("Unable to read the data store. Restore a valid backup before continuing.", { cause: e });
    }

    if (!data.ingestionStaging) {
      data.ingestionStaging = {};
      mutated = true;
    }
    if (!data.credentials) {
      const backupPath = this.filePath + '.pre-citizen-auth.bak';
      if (!fs.existsSync(backupPath)) fs.copyFileSync(this.filePath,backupPath);
      data.credentials = {}; mutated = true;
    }
    if (!data.citizenSessions) { data.citizenSessions = {}; mutated = true; }

    // Automatically sync full registry of 100+ Central and MP schemes
    try {
      const central = generateCentralSchemes();
      const mp = generateMadhyaPradeshSchemes();
      const existingKeys = new Set(Object.values(data.schemes).map((s) => s.stableSchemeKey));
      [...central.schemes, ...mp.schemes].forEach((s) => {
        if (!data.schemes[s.id] && !existingKeys.has(s.stableSchemeKey)) {
          data.schemes[s.id] = s;
          existingKeys.add(s.stableSchemeKey);
          mutated = true;
        }
      });
      [...central.sources, ...mp.sources].forEach((src) => {
        if (!data.sources[src.id]) {
          data.sources[src.id] = src;
          mutated = true;
        }
      });
      [...central.rules, ...mp.rules].forEach((r) => {
        if (!data.ruleVersions[r.id]) {
          data.ruleVersions[r.id] = r;
          mutated = true;
        }
      });
    } catch (err) {
      console.error("Error syncing schemesData into store:", err);
    }

    if (mutated) {
      this.save(data);
    }
    return data;
  }

  private save(data: SahayakStoreData): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const temporaryPath = this.filePath + ".tmp";
      fs.writeFileSync(temporaryPath, JSON.stringify(data, null, 2), { encoding: "utf-8", mode: 0o600 });
      fs.renameSync(temporaryPath, this.filePath);
    } catch (e) {
      console.error("Failed saving sahayak_store.json:", e);
      throw new Error("The data could not be saved.");
    }
  }

  // --- Users & Profiles ---
  public getCitizenCredential(email: string): CitizenCredential | undefined {
    return Object.values(this.data.credentials).find(c => c.email === email);
  }

  public registerCitizen(email: string, name: string, passwordHash: string, salt: string, language: "en" | "hi") {
    if (this.getCitizenCredential(email)) throw new Error("ACCOUNT_EXISTS");
    const now = new Date().toISOString();
    const user: User = { id: "usr_" + randomUUID(), name, identifier: email, role: "citizen", createdAt: now };
    const profile: CitizenProfile = { id: "prof_" + randomUUID(), ownerUserId: user.id, displayLabel: name, preferredLanguage: language, themePreference: "system", isHouseholdHead: true, facts: {}, createdAt: now, updatedAt: now };
    const consent: ConsentRecord = { id: "cons_" + randomUUID(), subjectProfileId: profile.id, actorUserId: user.id, purpose: "profile_storage", scope: "Account and user-supplied profile information", language, noticeVersion: "citizen-account-v1", grantedAt: now, captureMethod: "explicit_checkbox" };
    const next = { ...this.data, users: { ...this.data.users, [user.id]: user }, profiles: { ...this.data.profiles, [profile.id]: profile }, credentials: { ...this.data.credentials, [user.id]: { userId: user.id, email, passwordHash, salt, createdAt: now } }, consents: { ...this.data.consents, [consent.id]: consent } };
    this.save(next); this.data = next;
    return { user, profile };
  }

  public createCitizenSession(tokenHash: string, userId: string, expiresAt: number) {
    const sessions = Object.fromEntries(Object.entries(this.data.citizenSessions).filter(([,s]) => s.expiresAt > Date.now()));
    sessions[tokenHash] = { userId, expiresAt };
    const next = { ...this.data, citizenSessions: sessions };
    this.save(next); this.data = next;
  }

  public getCitizenSession(tokenHash: string): CitizenSession | undefined {
    const session = this.data.citizenSessions[tokenHash];
    return session && session.expiresAt > Date.now() && this.data.credentials[session.userId] && !this.data.users[session.userId]?.disabledAt ? session : undefined;
  }

  public revokeCitizenSession(tokenHash: string) {
    if (!this.data.citizenSessions[tokenHash]) return;
    const sessions = { ...this.data.citizenSessions }; delete sessions[tokenHash];
    const next = { ...this.data, citizenSessions: sessions }; this.save(next); this.data = next;
  }

  public deleteCitizenAccount(userId: string) {
    const ids = Object.values(this.data.profiles).filter(p => p.ownerUserId === userId).map(p => p.id);
    ids.forEach(id => this.deleteProfileData(id));
    Object.keys(this.data.households).forEach(id => { if (this.data.households[id].ownerUserId === userId) delete this.data.households[id]; });
    Object.keys(this.data.notifications).forEach(id => { if (this.data.notifications[id].userId === userId) delete this.data.notifications[id]; });
    Object.keys(this.data.citizenSessions).forEach(id => { if (this.data.citizenSessions[id].userId === userId) delete this.data.citizenSessions[id]; });
    delete this.data.credentials[userId]; delete this.data.users[userId]; this.save(this.data);
  }
  public getUser(userId: string): User | undefined {
    return this.data.users[userId];
  }

  public getOrCreateUser(identifier: string, name: string, role: User["role"] = "citizen"): User {
    const existing = Object.values(this.data.users).find((u) => u.identifier === identifier);
    if (existing) return existing;

    const newUser: User = {
      id: "usr_" + randomUUID(),
      name,
      identifier,
      role,
      createdAt: new Date().toISOString(),
    };
    this.data.users[newUser.id] = newUser;
    this.save(this.data);
    return newUser;
  }

  public getProfileByUserId(userId: string): CitizenProfile | undefined {
    return Object.values(this.data.profiles).find((p) => p.ownerUserId === userId && p.isHouseholdHead);
  }

  public getProfile(profileId: string): CitizenProfile | undefined {
    return this.data.profiles[profileId];
  }

  public updateProfileFact(profileId: string, fact: Partial<ProfileFact> & { key: string; value: any }): ProfileFact {
    let profile = this.data.profiles[profileId];
    if (!profile) {
      throw new Error("Profile not found: " + profileId);
    }

    const existing = profile.facts[fact.key];
    const updatedFact: ProfileFact = {
      id: existing?.id || "f_" + fact.key + "_" + Date.now(),
      profileId,
      key: fact.key,
      value: fact.value,
      valueType: fact.valueType || existing?.valueType || "string",
      provenance: fact.provenance || existing?.provenance || "citizen_entered",
      verificationStatus: fact.verificationStatus || existing?.verificationStatus || "reviewed_by_citizen",
      sourceDocumentId: fact.sourceDocumentId ?? existing?.sourceDocumentId,
      collectedAt: existing?.collectedAt || new Date().toISOString(),
      lastConfirmedAt: new Date().toISOString(),
      expiresAt: fact.expiresAt ?? existing?.expiresAt,
      purpose: fact.purpose || existing?.purpose || "eligibility_assessment",
    };

    profile.facts[fact.key] = updatedFact;
    profile.updatedAt = new Date().toISOString();
    this.save(this.data);
    return updatedFact;
  }

  // --- Household ---
  public getHouseholdByUserId(userId: string): Household | undefined {
    return Object.values(this.data.households).find((h) => h.ownerUserId === userId);
  }

  public addHouseholdMember(
    userId: string,
    fullName: string,
    relationship: HouseholdMember["relationshipLabel"],
    facts: Record<string, any>
  ): HouseholdMember {
    let hh = this.getHouseholdByUserId(userId);
    if (!hh) {
      hh = {
        id: "hh_" + Date.now(),
        ownerUserId: userId,
        label: fullName + "'s Household",
        members: [],
        createdAt: new Date().toISOString(),
      };
      this.data.households[hh.id] = hh;
    }

    const memberProfileId = "prof_mem_" + randomUUID();
    const memberProfile: CitizenProfile = {
      id: memberProfileId,
      ownerUserId: userId,
      displayLabel: fullName + " (" + relationship + ")",
      preferredLanguage: "hi",
      themePreference: "system",
      isHouseholdHead: false,
      facts: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    Object.entries(facts).forEach(([k, v]) => {
      memberProfile.facts[k] = {
        id: "f_" + k + "_" + Date.now(),
        profileId: memberProfileId,
        key: k,
        value: v,
        valueType: typeof v === "number" ? "number" : typeof v === "boolean" ? "boolean" : "string",
        provenance: "citizen_entered",
        verificationStatus: "reviewed_by_citizen",
        collectedAt: new Date().toISOString(),
        lastConfirmedAt: new Date().toISOString(),
        purpose: "eligibility_assessment",
      };
    });

    this.data.profiles[memberProfileId] = memberProfile;

    const newMember: HouseholdMember = {
      id: "mem_" + randomUUID(),
      householdId: hh.id,
      profileId: memberProfileId,
      relationshipLabel: relationship,
      fullName,
      consentState: "granted",
      consentNoticeVersion: "v2026.1",
      consentRecordedAt: new Date().toISOString(),
    };

    hh.members.push(newMember);
    this.save(this.data);
    return newMember;
  }

  public removeHouseholdMember(userId: string, memberId: string): boolean {
    const hh = this.getHouseholdByUserId(userId);
    if (!hh) return false;
    const idx = hh.members.findIndex((m) => m.id === memberId);
    if (idx !== -1) {
      const removed = hh.members.splice(idx, 1)[0];
      this.deleteProfileData(removed.profileId);
      this.save(this.data);
      return true;
    }
    return false;
  }

  // --- Documents ---
  public getDocuments(profileId: string): DocumentRecord[] {
    return Object.values(this.data.documents).filter((d) => d.profileId === profileId);
  }

  public addDocument(doc: Omit<DocumentRecord, "id" | "uploadedAt">): DocumentRecord {
    const newDoc: DocumentRecord = {
      ...doc,
      id: "doc_" + Date.now(),
      uploadedAt: new Date().toISOString(),
    };
    this.data.documents[newDoc.id] = newDoc;
    this.save(this.data);
    return newDoc;
  }

  public updateDocument(id: string, updates: Partial<DocumentRecord>): DocumentRecord | undefined {
    const doc = this.data.documents[id];
    if (!doc) return undefined;
    Object.assign(doc, updates);
    this.save(this.data);
    return doc;
  }

  public deleteDocument(id: string): boolean {
    if (this.data.documents[id]) {
      delete this.data.documents[id];
      this.save(this.data);
      return true;
    }
    return false;
  }

  // --- Schemes & Rules ---
  public getSchemes(): Scheme[] {
    // Older store files may already contain duplicate records from the former
    // legacy/generated registry merge. Hide duplicates at the repository
    // boundary without deleting user data or historical rule versions.
    const seen = new Set<string>();
    return Object.values(this.data.schemes).filter((scheme) => {
      if (seen.has(scheme.stableSchemeKey)) return false;
      seen.add(scheme.stableSchemeKey);
      return true;
    });
  }

  public getScheme(id: string): Scheme | undefined {
    if (!id) return undefined;
    // 1. Direct key match
    if (this.data.schemes[id]) return this.data.schemes[id];

    // 2. Case-insensitive key match
    const lowerId = id.toLowerCase().trim();
    const schemesList = Object.values(this.data.schemes);
    const directCaseMatch = schemesList.find((s) => s.id.toLowerCase() === lowerId);
    if (directCaseMatch) return directCaseMatch;

    // 3. Slug & prefix-normalized match
    const normalize = (str: string) =>
      str
        .toLowerCase()
        .trim()
        .replace(/^scheme_/, "")
        .replace(/^central_/, "")
        .replace(/^mp_/, "")
        .replace(/^central-/, "")
        .replace(/^mp-/, "")
        .replace(/[-_\s]+/g, "");

    const cleanQuery = normalize(lowerId);

    const slugMatch = schemesList.find((s) => {
      const cleanId = normalize(s.id);
      const cleanKey = normalize(s.stableSchemeKey);
      if (cleanId === cleanQuery || cleanKey === cleanQuery) return true;

      // Handle common acronyms and aliases
      if (cleanQuery === "pmfby" && cleanId.includes("pmfasalbima")) return true;
      if (
        (cleanQuery === "abpmjay" || cleanQuery === "pmjay") &&
        (cleanId.includes("pmjay") || cleanId.includes("abpmjay"))
      ) {
        return true;
      }
      if (cleanQuery === "pmkisan" && cleanId.includes("pmkisan")) return true;
      if (cleanQuery === "ladlibehna" && cleanId.includes("ladlibehna")) return true;

      return false;
    });

    return slugMatch;
  }

  public getRuleVersion(id: string): SchemeRuleVersion | undefined {
    if (!id) return undefined;
    if (this.data.ruleVersions[id]) return this.data.ruleVersions[id];
    // Case-insensitive fallback
    const lower = id.toLowerCase().trim();
    return Object.values(this.data.ruleVersions).find((r) => r.id.toLowerCase() === lower);
  }

  public getSchemeSources(schemeId: string): SchemeSource[] {
    const scheme = this.getScheme(schemeId);
    const targetId = scheme ? scheme.id : schemeId;
    return Object.values(this.data.sources).filter(
      (s) => (s.schemeId === schemeId || s.schemeId === targetId) && s.active
    );
  }

  // --- Assessments ---
  public saveAssessment(assessment: EligibilityAssessment): void {
    this.data.assessments[assessment.id] = assessment;
    this.save(this.data);
  }

  public getAssessment(id: string): EligibilityAssessment | undefined {
    return this.data.assessments[id];
  }

  public getAssessmentsForProfile(profileId: string): EligibilityAssessment[] {
    return Object.values(this.data.assessments).filter((a) => a.profileId === profileId);
  }

  // --- Applications ---
  public getApplications(profileId: string): ApplicationRecord[] {
    return Object.values(this.data.applications).filter((a) => a.profileId === profileId);
  }

  public getApplication(id: string): ApplicationRecord | undefined {
    return this.data.applications[id];
  }

  public saveApplication(app: ApplicationRecord): void {
    this.data.applications[app.id] = app;
    this.save(this.data);
  }

  public updateApplication(id: string, updates: Partial<ApplicationRecord>): ApplicationRecord | undefined {
    const app = this.data.applications[id];
    if (!app) return undefined;
    Object.assign(app, updates, { lastUpdatedAt: new Date().toISOString() });
    this.save(this.data);
    return app;
  }

  // --- Admin Governance & Source Monitoring ---
  public getUpdateProposals(): SchemeUpdateProposal[] {
    return Object.values(this.data.updateProposals);
  }

  public createUpdateProposal(prop: SchemeUpdateProposal): void {
    this.data.updateProposals[prop.id] = prop;
    this.save(this.data);
  }

  public approveUpdateProposal(proposalId: string, reviewerName: string): boolean {
    const prop = this.data.updateProposals[proposalId];
    if (!prop || prop.status !== "pending_review") return false;

    const scheme = this.data.schemes[prop.schemeId];
    if (!scheme) return false;

    const oldVersion = this.data.ruleVersions[scheme.activeRuleVersionId];
    const newVersionNumber = (oldVersion?.versionNumber || 1) + 1;
    const newVersionId = `rule_${scheme.stableSchemeKey.toLowerCase()}_v${newVersionNumber}`;

    // Create new immutable rule version
    const newVersion: SchemeRuleVersion = {
      id: newVersionId,
      schemeId: scheme.id,
      versionNumber: newVersionNumber,
      verificationState: "active",
      sourceSnapshotRefs: Array.from(new Set([...(oldVersion?.sourceSnapshotRefs || []), prop.sourceUrl])),
      lastVerifiedAt: new Date().toISOString().split("T")[0],
      draftedBy: "Source Change Engine",
      reviewedBy: reviewerName,
      approvedBy: reviewerName,
      approvedAt: new Date().toISOString(),
      changeSummary: prop.summaryEn,
      supersedesVersionId: oldVersion?.id,
      conditions:
        Array.isArray(prop.proposedRuleSnapshotJson?.conditions)
          ? prop.proposedRuleSnapshotJson.conditions
          : oldVersion
            ? [...oldVersion.conditions]
            : [],
    };

    this.data.ruleVersions[newVersionId] = newVersion;
    if (oldVersion) oldVersion.verificationState = "retired";
    scheme.activeRuleVersionId = newVersionId;
    prop.status = "approved";
    prop.reviewedBy = reviewerName;
    prop.reviewedAt = new Date().toISOString();

    // Log admin audit event
    this.addAuditEvent({
      actorId: reviewerName,
      actorRole: "admin",
      action: "RULE_UPDATE_APPROVED",
      objectType: "SchemeUpdateProposal",
      objectId: proposalId,
      details: `Approved update for ${scheme.nameEn}. New active version: ${newVersionNumber}.`,
    });

    this.save(this.data);
    return true;
  }

  public rejectUpdateProposal(proposalId: string, reviewerName: string, reason: string): boolean {
    const prop = this.data.updateProposals[proposalId];
    if (!prop || prop.status !== "pending_review") return false;

    prop.status = "rejected";
    prop.reviewedBy = reviewerName;
    prop.reviewedAt = new Date().toISOString();
    prop.reviewNotes = reason;

    this.addAuditEvent({
      actorId: reviewerName,
      actorRole: "admin",
      action: "RULE_UPDATE_REJECTED",
      objectType: "SchemeUpdateProposal",
      objectId: proposalId,
      details: `Rejected update proposal ${proposalId}. Reason: ${reason}`,
    });

    this.save(this.data);
    return true;
  }

  public addAuditEvent(event: Omit<AdminAuditEvent, "id" | "timestamp">): AdminAuditEvent {
    const fullEvent: AdminAuditEvent = {
      ...event,
      id: "aud_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
    };
    this.data.auditEvents.unshift(fullEvent);
    this.save(this.data);
    return fullEvent;
  }

  public getAuditEvents(): AdminAuditEvent[] {
    return this.data.auditEvents;
  }

  public saveIngestionStaging(proposal: { id: string; [key: string]: any }): void {
    this.data.ingestionStaging[proposal.id] = proposal;
    this.save(this.data);
  }

  public getIngestionStaging(): any[] {
    return Object.values(this.data.ingestionStaging);
  }

  // --- Notifications ---
  public getNotifications(userId: string): NotificationRecord[] {
    return Object.values(this.data.notifications)
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public markNotificationRead(id: string, userId?: string): boolean {
    if (this.data.notifications[id] && (!userId || this.data.notifications[id].userId === userId)) {
      this.data.notifications[id].read = true;
      this.save(this.data);
      return true;
    }
    return false;
  }

  // --- Reset/Export ---
  public exportData(): SahayakStoreData {
    return this.data;
  }

  public resetDemoData(): void {
    this.data = getInitialStore();
    this.save(this.data);
  }

  public deleteProfileData(profileId: string): boolean {
    const profile = this.data.profiles[profileId];
    if (!profile) return false;

    Object.keys(this.data.documents).forEach((id) => {
      if (this.data.documents[id].profileId === profileId) delete this.data.documents[id];
    });
    Object.keys(this.data.assessments).forEach((id) => {
      if (this.data.assessments[id].profileId === profileId) delete this.data.assessments[id];
    });
    Object.keys(this.data.applications).forEach((id) => {
      if (this.data.applications[id].profileId === profileId) delete this.data.applications[id];
    });
    Object.keys(this.data.consents).forEach((id) => {
      if (this.data.consents[id].subjectProfileId === profileId) delete this.data.consents[id];
    });
    Object.values(this.data.households).forEach((household) => {
      household.members = household.members.filter((member) => member.profileId !== profileId);
    });
    delete this.data.profiles[profileId];
    this.save(this.data);
    return true;
  }
}

// Global singleton instance for server routes
const storeGlobal = globalThis as typeof globalThis & { sahayakStoreInstance?: SahayakStore };
export const store = storeGlobal.sahayakStoreInstance ??= new SahayakStore();
export const sahayakStore = store;
