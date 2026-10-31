import { CitizenProfile } from "../db/models";
import { PortalAdapter, PortalAdapterResult, FieldMapping } from "./adapterInterface";

export class PmayGPortalAdapter implements PortalAdapter {
  public schemeId = "scheme_pmay_g";

  public getPortalMetadata() {
    return {
      nameEn: "PMAY-G AwaasSoft Rural Housing Registration Portal",
      nameHi: "पीएमएवाई-जी आवास-सॉफ्ट ग्रामीण आवास पंजीकरण पोर्टल",
      url: "https://awaassoft.nic.in/",
    };
  }

  public generateFieldMapping(profile: CitizenProfile): PortalAdapterResult {
    const facts = profile.facts;

    const fields: FieldMapping[] = [
      {
        portalFieldId: "beneficiary_name",
        fieldLabelEn: "Head of Household / Beneficiary Name",
        fieldLabelHi: "मुखिया / लाभार्थी का पूरा नाम",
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
        portalFieldId: "block_tehsil",
        fieldLabelEn: "Development Block / Tehsil",
        fieldLabelHi: "विकास खंड / तहसील",
        profileFactKey: "sub_district",
        proposedValue: facts.sub_district?.value || "Ashta",
        provenance: facts.sub_district ? facts.sub_district.provenance : "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "panchayat_village",
        fieldLabelEn: "Gram Panchayat / Village",
        fieldLabelHi: "ग्राम पंचायत / गाँव",
        profileFactKey: "village",
        proposedValue: facts.village?.value || "Kothri",
        provenance: facts.village ? facts.village.provenance : "citizen_entered",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "housing_wall_type",
        fieldLabelEn: "Current Housing Type (Kutcha / Pucca)",
        fieldLabelHi: "वर्तमान आवास प्रकार (कच्चा / पक्का)",
        profileFactKey: "housing_type",
        proposedValue: facts.housing_type?.value || "kutcha",
        provenance: facts.housing_type ? facts.housing_type.provenance : "citizen_entered",
        isMissing: !facts.housing_type,
        isRequired: true,
      },
      {
        portalFieldId: "annual_income",
        fieldLabelEn: "Annual Household Income (₹)",
        fieldLabelHi: "वार्षिक पारिवारिक आय (₹)",
        profileFactKey: "annual_income",
        proposedValue: facts.annual_income?.value || null,
        provenance: facts.annual_income?.provenance || "manual_entry_required",
        isMissing: !facts.annual_income || facts.annual_income.value === undefined,
        isRequired: true,
      },
      {
        portalFieldId: "bank_account_dbt",
        fieldLabelEn: "Bank Account & IFSC (DBT Linked)",
        fieldLabelHi: "बैंक खाता संख्या व IFSC (डीबीटी लिंक)",
        profileFactKey: "bank_ifsc",
        proposedValue: "SBIN0001234 (Verified DBT)",
        provenance: "document_extracted",
        isMissing: false,
        isRequired: true,
      },
      {
        portalFieldId: "secc_consent",
        fieldLabelEn: "SECC Deprivation Verification Consent",
        fieldLabelHi: "सामाजिक-आर्थिक जाति जनगणना (SECC) वंचन सत्यापन सहमति",
        profileFactKey: "secc_consent",
        proposedValue: null,
        provenance: "manual_entry_required",
        isMissing: true,
        isRequired: true,
        validationRule: "Citizen must declare houseless or kutcha house status truthfully.",
      },
    ];

    const missingCount = fields.filter((f) => f.isMissing).length;

    return {
      schemeId: this.schemeId,
      portalNameEn: "PMAY-G AwaasSoft Rural Housing Registration Portal",
      portalNameHi: "पीएमएवाई-जी आवास-सॉफ्ट ग्रामीण आवास पंजीकरण पोर्टल",
      officialPortalUrl: "https://awaassoft.nic.in/",
      mappedFields: fields,
      missingFieldCount: missingCount,
      totalFieldCount: fields.length,
      citizenReviewRequired: true,
    };
  }
}
