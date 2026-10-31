import { CitizenProfile, FactProvenance } from "../db/models";

export interface FieldMapping {
  portalFieldId: string;
  fieldLabelEn: string;
  fieldLabelHi: string;
  profileFactKey: string;
  proposedValue: any;
  provenance: FactProvenance | "manual_entry_required";
  isMissing: boolean;
  isRequired: boolean;
  validationRule?: string;
}

export interface PortalAdapterResult {
  schemeId: string;
  portalNameEn: string;
  portalNameHi: string;
  officialPortalUrl: string;
  mappedFields: FieldMapping[];
  missingFieldCount: number;
  totalFieldCount: number;
  citizenReviewRequired: boolean;
}

export interface PortalAdapter {
  schemeId: string;
  getPortalMetadata(): { nameEn: string; nameHi: string; url: string };
  generateFieldMapping(profile: CitizenProfile): PortalAdapterResult;
}
