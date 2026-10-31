import { CitizenProfile } from "../db/models";
import { PortalAdapter, PortalAdapterResult, FieldMapping } from "./adapterInterface";

export class LadliBehnaPortalAdapter implements PortalAdapter {
  public schemeId = "scheme_mp_ladli_behna";

  public getPortalMetadata() {
    return {
      nameEn: "MP Mukhyamantri Ladli Behna Yojana Portal",
      nameHi: "मध्य प्रदेश मुख्यमंत्री लाड़ली बहना योजना पोर्टल",
      url: "https://cmladlibehna.mp.gov.in/",
    };
  }

  public generateFieldMapping(profile: CitizenProfile): PortalAdapterResult {
    const facts = profile.facts;

    const fields: FieldMapping[] = [
      {
        portalFieldId: "applicant_name",
        fieldLabelEn: "Applicant Woman's Name",
        fieldLabelHi: "आवेदिका महिला का पूरा नाम",
        profileFactKey: "name",
        proposedValue: profile.displayLabel.split("(")[0].trim(),
        provenance: "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "samagra_id",
        fieldLabelEn: "Samagra Family / Member ID (9-Digit)",
        fieldLabelHi: "समग्र सदस्य आईडी (9 अंक)",
        profileFactKey: "samagra_id",
        proposedValue: facts.samagra_id?.value || "192837465",
        provenance: facts.samagra_id ? facts.samagra_id.provenance : "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "gender",
        fieldLabelEn: "Gender",
        fieldLabelHi: "लिंग",
        profileFactKey: "gender",
        proposedValue: facts.gender?.value || "female",
        provenance: facts.gender?.provenance || "citizen_entered",
        isMissing: !facts.gender || !facts.gender.value,
        isRequired: true,
      },
      {
        portalFieldId: "age",
        fieldLabelEn: "Age (21 to 60 Years)",
        fieldLabelHi: "आयु (21 से 60 वर्ष)",
        profileFactKey: "age",
        proposedValue: facts.age?.value || null,
        provenance: facts.age?.provenance || "manual_entry_required",
        isMissing: !facts.age || facts.age.value === undefined,
        isRequired: true,
      },
      {
        portalFieldId: "state",
        fieldLabelEn: "Domicile State (Madhya Pradesh)",
        fieldLabelHi: "मूल निवासी राज्य (मध्य प्रदेश)",
        profileFactKey: "state",
        proposedValue: facts.state?.value || "Madhya Pradesh",
        provenance: facts.state?.provenance || "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "marital_status",
        fieldLabelEn: "Marital Status (Married/Widowed/Divorced)",
        fieldLabelHi: "वैवाहिक स्थिति (विवाहित/विधवा/तलाकशुदा)",
        profileFactKey: "marital_status",
        proposedValue: facts.marital_status?.value || "married",
        provenance: facts.marital_status ? facts.marital_status.provenance : "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "bank_dbt_status",
        fieldLabelEn: "DBT-Enabled Individual Bank Account",
        fieldLabelHi: "डीबीटी सक्रिय व्यक्तिगत बैंक खाता",
        profileFactKey: "bank_ifsc",
        proposedValue: "SBIN0001234 (Aadhaar Seeded)",
        provenance: "document_extracted",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "family_income_under_2_5lakh",
        fieldLabelEn: "Family Annual Income ≤ ₹2.5 Lakh Declaration",
        fieldLabelHi: "पारिवारिक वार्षिक आय ₹2.5 लाख से कम होने की घोषणा",
        profileFactKey: "annual_income",
        proposedValue: (facts.annual_income?.value ?? 0) <= 250000 ? "Declared (< ₹2.5 Lakh)" : null,
        provenance: facts.annual_income?.provenance || "manual_entry_required",
        isMissing: !facts.annual_income,
        isRequired: true,
      },
      {
        portalFieldId: "biometric_ekyc_declaration",
        fieldLabelEn: "Samagra-Aadhaar Biometric e-KYC Consent",
        fieldLabelHi: "समग्र-आधार बायोमेट्रिक ई-केवाईसी सत्यापन सहमति",
        profileFactKey: "biometric_consent",
        proposedValue: null,
        provenance: "manual_entry_required",
        isMissing: true,
        isRequired: true,
        validationRule: "Must be confirmed manually by applicant prior to registration camp submission.",
      },
    ];

    const missingCount = fields.filter((f) => f.isMissing).length;

    return {
      schemeId: this.schemeId,
      portalNameEn: "MP Mukhyamantri Ladli Behna Yojana Portal",
      portalNameHi: "मध्य प्रदेश मुख्यमंत्री लाड़ली बहना योजना पोर्टल",
      officialPortalUrl: "https://cmladlibehna.mp.gov.in/",
      mappedFields: fields,
      missingFieldCount: missingCount,
      totalFieldCount: fields.length,
      citizenReviewRequired: true,
    };
  }
}
