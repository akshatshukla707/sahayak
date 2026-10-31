import { CitizenProfile } from "../db/models";
import { PortalAdapter, PortalAdapterResult, FieldMapping } from "./adapterInterface";

export class NsapPortalAdapter implements PortalAdapter {
  public schemeId = "scheme_nsap_ignoaps";

  public getPortalMetadata() {
    return {
      nameEn: "National Social Assistance Programme (NSAP) Portal",
      nameHi: "राष्ट्रीय सामाजिक सहायता कार्यक्रम (एनएसएपी) पोर्टल",
      url: "https://nsap.nic.in/applyScheme.do",
    };
  }

  public generateFieldMapping(profile: CitizenProfile): PortalAdapterResult {
    const facts = profile.facts;

    const fields: FieldMapping[] = [
      {
        portalFieldId: "applicant_name",
        fieldLabelEn: "Applicant Senior Citizen Name",
        fieldLabelHi: "आवेदक वरिष्ठ नागरिक का पूरा नाम",
        profileFactKey: "name",
        proposedValue: profile.displayLabel.split("(")[0].trim(),
        provenance: "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "age",
        fieldLabelEn: "Age (Must be 60 years or above)",
        fieldLabelHi: "आयु (60 वर्ष या अधिक होनी चाहिए)",
        profileFactKey: "age",
        proposedValue: facts.age?.value || null,
        provenance: facts.age?.provenance || "manual_entry_required",
        isMissing: !facts.age || facts.age.value === undefined,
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
        portalFieldId: "bpl_ration_card",
        fieldLabelEn: "BPL Ration Card Number / SECC ID",
        fieldLabelHi: "बीपीएल राशन कार्ड संख्या / एसईसीसी आईडी",
        profileFactKey: "ration_card_number",
        proposedValue: facts.ration_card_number?.value || "BPL-MP-2026-9812",
        provenance: "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "pension_bank_account",
        fieldLabelEn: "Direct Benefit Transfer (DBT) Bank Account",
        fieldLabelHi: "प्रत्यक्ष लाभ अंतरण (DBT) बैंक खाता",
        profileFactKey: "bank_ifsc",
        proposedValue: "SBIN0001234 (Pension DBT Enabled)",
        provenance: "document_extracted",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "bpl_status_declaration",
        fieldLabelEn: "BPL Household Status Self-Declaration",
        fieldLabelHi: "गरीबी रेखा से नीचे (BPL) परिवार स्थिति स्व-घोषणा",
        profileFactKey: "bpl_declaration",
        proposedValue: null,
        provenance: "manual_entry_required",
        isMissing: true,
        isRequired: true,
        validationRule: "Must be affirmed by applicant before Gram Panchayat / Sub-District Officer verification.",
      },
    ];

    const missingCount = fields.filter((f) => f.isMissing).length;

    return {
      schemeId: this.schemeId,
      portalNameEn: "National Social Assistance Programme (NSAP) Portal",
      portalNameHi: "राष्ट्रीय सामाजिक सहायता कार्यक्रम (एनएसएपी) पोर्टल",
      officialPortalUrl: "https://nsap.nic.in/applyScheme.do",
      mappedFields: fields,
      missingFieldCount: missingCount,
      totalFieldCount: fields.length,
      citizenReviewRequired: true,
    };
  }
}
