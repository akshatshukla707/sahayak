const test = require("node:test");
const assert = require("node:assert");

// Mock RulesEngine test runner matching engine.ts logic
function evaluateCondition(condition, fact) {
  if (!fact || fact.value === undefined || fact.value === null || fact.value === "" || fact.value === "unknown") {
    return { result: "unknown", factKeyUsed: condition.factKey };
  }

  const val = fact.value;
  let passes = false;

  switch (condition.operator) {
    case "equals":
      passes = String(val).trim().toLowerCase() === String(condition.expectedValue).trim().toLowerCase();
      break;
    case "is_true":
      passes = val === true || val === "true" || val === 1 || val === "yes";
      break;
    case "is_false":
      passes = val === false || val === "false" || val === 0 || val === "no";
      break;
    case "age_at_least":
      passes = Number(val) >= Number(condition.expectedValue);
      break;
    case "numeric_between":
      passes = Number(val) >= condition.expectedValue[0] && Number(val) <= condition.expectedValue[1];
      break;
    case "income_below": {
      const threshold = Number(condition.expectedValue);
      if (typeof val === "object" && val !== null && "min" in val && "max" in val) {
        if (Number(val.max) <= threshold) passes = true;
        else if (Number(val.min) > threshold) passes = false;
        else return { result: "unknown", reason: "range_crosses_threshold" };
      } else {
        passes = Number(val) <= threshold;
      }
      break;
    }
    default:
      passes = false;
  }
  return { result: passes ? "pass" : "fail" };
}

function evaluateScheme(profile, ruleVersion) {
  if (ruleVersion.verificationState !== "active") {
    return { outcome: "rules_need_verification" };
  }
  let hasFailedMandatory = false;
  let hasUnknownMandatory = false;

  for (const c of ruleVersion.conditions) {
    const res = evaluateCondition(c, profile.facts[c.factKey]);
    if (res.result === "unknown" && c.mandatory) hasUnknownMandatory = true;
    if (res.result === "fail" && c.mandatory) hasFailedMandatory = true;
  }

  if (hasFailedMandatory) return { outcome: "likely_not_eligible" };
  if (hasUnknownMandatory) return { outcome: "needs_more_information" };
  return { outcome: "likely_eligible" };
}

test("Rules Engine: Likely Eligible when all mandatory conditions pass", () => {
  const profile = {
    facts: {
      age: { value: 45 },
      owns_cultivable_land: { value: true },
      is_taxpayer: { value: false },
    },
  };
  const rule = {
    verificationState: "active",
    conditions: [
      { factKey: "age", operator: "age_at_least", expectedValue: 18, mandatory: true },
      { factKey: "owns_cultivable_land", operator: "is_true", expectedValue: true, mandatory: true },
      { factKey: "is_taxpayer", operator: "is_false", expectedValue: false, mandatory: true },
    ],
  };
  const res = evaluateScheme(profile, rule);
  assert.strictEqual(res.outcome, "likely_eligible");
});

test("Rules Engine: Likely Not Eligible when mandatory condition fails", () => {
  const profile = {
    facts: {
      age: { value: 16 }, // below 18
      owns_cultivable_land: { value: true },
      is_taxpayer: { value: false },
    },
  };
  const rule = {
    verificationState: "active",
    conditions: [
      { factKey: "age", operator: "age_at_least", expectedValue: 18, mandatory: true },
    ],
  };
  const res = evaluateScheme(profile, rule);
  assert.strictEqual(res.outcome, "likely_not_eligible");
});

test("Rules Engine: Needs More Information when required fact is missing", () => {
  const profile = {
    facts: {
      age: { value: 45 },
      // owns_cultivable_land is missing!
    },
  };
  const rule = {
    verificationState: "active",
    conditions: [
      { factKey: "age", operator: "age_at_least", expectedValue: 18, mandatory: true },
      { factKey: "owns_cultivable_land", operator: "is_true", expectedValue: true, mandatory: true },
    ],
  };
  const res = evaluateScheme(profile, rule);
  assert.strictEqual(res.outcome, "needs_more_information");
});

test("Rules Engine: Income range crossing threshold returns needs_more_information", () => {
  const profile = {
    facts: {
      annual_income: { value: { min: 200000, max: 300000 } }, // crosses 250000 threshold
    },
  };
  const rule = {
    verificationState: "active",
    conditions: [
      { factKey: "annual_income", operator: "income_below", expectedValue: 250000, mandatory: true },
    ],
  };
  const res = evaluateScheme(profile, rule);
  assert.strictEqual(res.outcome, "needs_more_information");
});

test("Rules Engine: Rules Need Verification if rule version is draft/unapproved", () => {
  const profile = { facts: {} };
  const rule = {
    verificationState: "draft",
    conditions: [],
  };
  const res = evaluateScheme(profile, rule);
  assert.strictEqual(res.outcome, "rules_need_verification");
});
