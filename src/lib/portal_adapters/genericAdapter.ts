import { CitizenProfile } from "../db/models";
import { FieldMapping, PortalAdapter, PortalAdapterResult } from "./adapterInterface";

/** Safe fallback for schemes without a published form adapter. */
export class GenericPortalAdapter implements PortalAdapter {
  public constructor(public schemeId: string) {}

  public getPortalMetadata() {
    return {
      nameEn: "Official government application portal",
      nameHi: "आधिकारिक सरकारी आवेदन पोर्टल",
      url: "",
    };
  }

  public generateFieldMapping(profile: CitizenProfile): PortalAdapterResult {
    const fields: FieldMapping[] = [
      {
        portalFieldId: "applicant_name",
        fieldLabelEn: "Applicant name",
        fieldLabelHi: "आवेदक का नाम",
        profileFactKey: "name",
        proposedValue: profile.displayLabel.split("(")[0].trim(),
        provenance: "citizen_entered",
        isMissing: !profile.displayLabel,
        isRequired: true,
      },
      ...(["state", "district", "age", "gender", "annual_income"] as const).map((key) => {
        const fact = profile.facts[key];
        return {
          portalFieldId: key,
          fieldLabelEn: key.replace("_", " "),
          fieldLabelHi: key === "annual_income" ? "वार्षिक आय" : key,
          profileFactKey: key,
          proposedValue: fact?.value ?? null,
          provenance: fact?.provenance || "manual_entry_required",
          isMissing: !fact || fact.value === undefined || fact.value === null || fact.value === "",
          isRequired: false,
        } satisfies FieldMapping;
      }),
    ];

    return {
      schemeId: this.schemeId,
      portalNameEn: "Official government application portal",
      portalNameHi: "आधिकारिक सरकारी आवेदन पोर्टल",
      officialPortalUrl: "",
      mappedFields: fields,
      missingFieldCount: fields.filter((field) => field.isMissing).length,
      totalFieldCount: fields.length,
      citizenReviewRequired: true,
    };
  }
}
