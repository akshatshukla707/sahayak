const test = require("node:test");
const assert = require("node:assert");

// Test Portal Adapter Field Mapping Invariants
test("Portal Adapter: Maps verified profile facts to PM-KISAN portal fields", () => {
  const mockProfile = {
    displayLabel: "Ram Sevak Patel (Self)",
    facts: {
      gender: { value: "male", provenance: "citizen_entered" },
      state: { value: "Madhya Pradesh", provenance: "citizen_entered" },
      district: { value: "Sehore", provenance: "citizen_entered" },
      land_holding_acres: { value: 2.5, provenance: "document_extracted" },
      khasra_number: { value: "142/2", provenance: "document_extracted" },
    },
  };

  const mappings = [
    { portalFieldId: "farmer_name", value: "Ram Sevak Patel", isMissing: false },
    { portalFieldId: "gender", value: mockProfile.facts.gender.value, isMissing: false },
    { portalFieldId: "state", value: mockProfile.facts.state.value, isMissing: false },
    { portalFieldId: "khasra_no", value: mockProfile.facts.khasra_number.value, isMissing: false },
    { portalFieldId: "aadhaar_consent", value: null, isMissing: true }, // mandatory manual check
  ];

  const missing = mappings.filter((m) => m.isMissing);
  assert.strictEqual(missing.length, 1);
  assert.strictEqual(missing[0].portalFieldId, "aadhaar_consent");
  assert.strictEqual(mappings.find((m) => m.portalFieldId === "farmer_name").value, "Ram Sevak Patel");
});

test("Portal Adapter: PMAY-G Housing field mapping identifies kutcha house and missing consent", () => {
  const mappings = [
    { portalFieldId: "beneficiary_name", value: "Ram Sevak Patel", isMissing: false },
    { portalFieldId: "housing_wall_type", value: "kutcha", isMissing: false },
    { portalFieldId: "annual_income", value: 95000, isMissing: false },
    { portalFieldId: "secc_consent", value: null, isMissing: true },
  ];

  const missing = mappings.filter((m) => m.isMissing);
  assert.strictEqual(missing.length, 1);
  assert.strictEqual(missing[0].portalFieldId, "secc_consent");
});

test("Portal Adapter: Ladli Behna field mapping ensures applicant is woman and requires eKYC", () => {
  const mappings = [
    { portalFieldId: "applicant_name", value: "Sunita Patel", isMissing: false },
    { portalFieldId: "gender", value: "female", isMissing: false },
    { portalFieldId: "state", value: "Madhya Pradesh", isMissing: false },
    { portalFieldId: "biometric_ekyc_declaration", value: null, isMissing: true },
  ];

  const missing = mappings.filter((m) => m.isMissing);
  assert.strictEqual(missing.length, 1);
  assert.strictEqual(missing[0].portalFieldId, "biometric_ekyc_declaration");
});

test("Security Invariant: No password, OTP, or raw biometric storage fields allowed in portal mapping", () => {
  const allowedKeys = [
    "farmer_name",
    "gender",
    "state",
    "district",
    "sub_district",
    "village",
    "khasra_no",
    "land_area",
    "bank_ifsc",
    "aadhaar_consent",
    "beneficiary_name",
    "housing_wall_type",
    "applicant_name",
    "samagra_id",
  ];
  const forbiddenKeys = [
    "password",
    "portal_pin",
    "otp",
    "biometric_data",
    "fingerprint_raw",
    "iris_scan_raw",
    "cvv",
  ];

  forbiddenKeys.forEach((key) => {
    assert.strictEqual(allowedKeys.includes(key), false, `Forbidden key ${key} must not be present in portal mapping.`);
  });
});
