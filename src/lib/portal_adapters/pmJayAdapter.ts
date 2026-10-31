import { CitizenProfile } from "../db/models";
import { PortalAdapter, PortalAdapterResult, FieldMapping } from "./adapterInterface";

export class PmJayPortalAdapter implements PortalAdapter {
  public schemeId = "scheme_pm_jay";

  public getPortalMetadata() {
    return {
      nameEn: "Ayushman Bharat PM-JAY Beneficiary Portal",
      nameHi: "आयुष्मान भारत पीएम-जय लाभार्थी पोर्टल",
      url: "https://beneficiary.nha.gov.in/",
    };
  }

  public generateFieldMapping(profile: CitizenProfile): PortalAdapterResult {
    const facts = profile.facts;

    const fields: FieldMapping[] = [
      {
        portalFieldId: "beneficiary_name",
        fieldLabelEn: "Beneficiary Full Name",
        fieldLabelHi: "लाभार्थी का पूरा नाम",
        profileFactKey: "name",
        proposedValue: profile.displayLabel.split("(")[0].trim(),
        provenance: "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "gender",
        fieldLabelEn: "Gender",
        fieldLabelHi: "लिंग",
        profileFactKey: "gender",
        proposedValue: facts.gender?.value || null,
        provenance: facts.gender?.provenance || "manual_entry_required",
        isMissing: !facts.gender || !facts.gender.value,
        isRequired: true,
      },
      {
        portalFieldId: "age",
        fieldLabelEn: "Age",
        fieldLabelHi: "आयु",
        profileFactKey: "age",
        proposedValue: facts.age?.value || null,
        provenance: facts.age?.provenance || "manual_entry_required",
        isMissing: !facts.age || facts.age.value === undefined,
        isRequired: true,
      },
      {
        portalFieldId: "state",
        fieldLabelEn: "State",
        fieldLabelHi: "राज्य",
        profileFactKey: "state",
        proposedValue: facts.state?.value || null,
        provenance: facts.state?.provenance || "manual_entry_required",
        isMissing: !facts.state || !facts.state.value,
        isRequired: true,
      },
      {
        portalFieldId: "district",
        fieldLabelEn: "District",
        fieldLabelHi: "ज़िला",
        profileFactKey: "district",
        proposedValue: facts.district?.value || null,
        provenance: facts.district?.provenance || "manual_entry_required",
        isMissing: !facts.district || !facts.district.value,
        isRequired: true,
      },
      {
        portalFieldId: "ration_card_type",
        fieldLabelEn: "Ration Card / SECC Beneficiary Category",
        fieldLabelHi: "राशन कार्ड / एसईसीसी लाभार्थी श्रेणी",
        profileFactKey: "ration_card_type",
        proposedValue: facts.ration_card_type?.value || "BPL / NFSA Priority",
        provenance: facts.ration_card_type ? facts.ration_card_type.provenance : "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "aadhaar_auth_consent",
        fieldLabelEn: "Aadhaar e-KYC Ayushman Card Generation Consent",
        fieldLabelHi: "आयुष्मान कार्ड निर्माण हेतु आधार ई-केवाईसी सत्यापन सहमति",
        profileFactKey: "aadhaar_consent",
        proposedValue: null,
        provenance: "manual_entry_required",
        isMissing: true,
        isRequired: true,
        validationRule: "Must be confirmed manually via OTP or Biometric at CSC / Hospital Ayushman Kiosk.",
      },
    ];

    const missingCount = fields.filter((f) => f.isMissing).length;

    return {
      schemeId: this.schemeId,
      portalNameEn: "Ayushman Bharat PM-JAY Beneficiary Portal",
      portalNameHi: "आयुष्मान भारत पीएम-जय लाभार्थी पोर्टल",
      officialPortalUrl: "https://beneficiary.nha.gov.in/",
      mappedFields: fields,
      missingFieldCount: missingCount,
      totalFieldCount: fields.length,
      citizenReviewRequired: true,
    };
  }
}
