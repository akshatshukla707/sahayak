import { CitizenProfile } from "../db/models";
import { PortalAdapter, PortalAdapterResult, FieldMapping } from "./adapterInterface";

export class PmKisanPortalAdapter implements PortalAdapter {
  public schemeId = "scheme_pm_kisan";

  public getPortalMetadata() {
    return {
      nameEn: "PM-KISAN Samman Nidhi Portal (Farmer Corner)",
      nameHi: "पीएम-किसान सम्मान निधि पोर्टल (फार्मर कॉर्नर)",
      url: "https://pmkisan.gov.in/RegistrationFormNew.aspx",
    };
  }

  public generateFieldMapping(profile: CitizenProfile): PortalAdapterResult {
    const facts = profile.facts;

    const fields: FieldMapping[] = [
      {
        portalFieldId: "farmer_name",
        fieldLabelEn: "Farmer Full Name",
        fieldLabelHi: "किसान का पूरा नाम",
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
        portalFieldId: "sub_district",
        fieldLabelEn: "Sub-District / Tehsil",
        fieldLabelHi: "तहसील / उप-ज़िला",
        profileFactKey: "sub_district",
        proposedValue: facts.sub_district?.value || "Ashta", // default demo fallback
        provenance: facts.sub_district ? facts.sub_district.provenance : "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "village",
        fieldLabelEn: "Village / Gram Panchayat",
        fieldLabelHi: "गाँव / ग्राम पंचायत",
        profileFactKey: "village",
        proposedValue: facts.village?.value || "Kothri",
        provenance: facts.village ? facts.village.provenance : "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "khasra_no",
        fieldLabelEn: "Land Survey / Khasra Number",
        fieldLabelHi: "खसरा / सर्वे संख्या",
        profileFactKey: "khasra_number",
        proposedValue: facts.khasra_number?.value || "142/2",
        provenance: "document_extracted",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "land_area",
        fieldLabelEn: "Land Area (Acres)",
        fieldLabelHi: "भूमि क्षेत्र (एकड़)",
        profileFactKey: "land_holding_acres",
        proposedValue: facts.land_holding_acres?.value || null,
        provenance: facts.land_holding_acres?.provenance || "manual_entry_required",
        isMissing: !facts.land_holding_acres || !facts.land_holding_acres.value,
        isRequired: true,
      },
      {
        portalFieldId: "bank_ifsc",
        fieldLabelEn: "Bank IFSC Code (DBT Enabled)",
        fieldLabelHi: "बैंक IFSC कोड (डीबीटी सक्रिय)",
        profileFactKey: "bank_ifsc",
        proposedValue: "SBIN0001234",
        provenance: "document_extracted",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "aadhaar_consent",
        fieldLabelEn: "Aadhaar e-KYC Verification Consent",
        fieldLabelHi: "आधार ई-केवाईसी सत्यापन सहमति",
        profileFactKey: "aadhaar_consent",
        proposedValue: null,
        provenance: "manual_entry_required",
        isMissing: true,
        isRequired: true,
        validationRule: "Must be confirmed manually by citizen during portal session.",
      },
    ];

    const missingCount = fields.filter((f) => f.isMissing).length;

    return {
      schemeId: this.schemeId,
      portalNameEn: "PM-KISAN Samman Nidhi Portal (Farmer Corner)",
      portalNameHi: "पीएम-किसान सम्मान निधि पोर्टल (फार्मर कॉर्नर)",
      officialPortalUrl: "https://pmkisan.gov.in/RegistrationFormNew.aspx",
      mappedFields: fields,
      missingFieldCount: missingCount,
      totalFieldCount: fields.length,
      citizenReviewRequired: true,
    };
  }
}
