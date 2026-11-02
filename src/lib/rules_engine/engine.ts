import {
  CitizenProfile,
  SchemeRuleVersion,
  EligibilityCondition,
  ConditionEvaluationResult,
  EligibilityAssessment,
  EligibilityOutcome,
  FactProvenance,
} from "../db/models";

export interface EvaluationInput {
  profile: CitizenProfile;
  ruleVersion: SchemeRuleVersion;
  sourceUrl: string;
}

export class RulesEngine {
  public static evaluateScheme(input: EvaluationInput): EligibilityAssessment {
    const { profile, ruleVersion, sourceUrl } = input;

    // Invariant 3: Check if rule version is verified and currently active
    if (ruleVersion.verificationState !== "active" && ruleVersion.verificationState !== "approved") {
      return {
        id: "assess_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        profileId: profile.id,
        schemeId: ruleVersion.schemeId,
        ruleVersionId: ruleVersion.id,
        outcome: "rules_need_verification",
        conditionResults: [],
        missingFactKeys: [],
        evaluatedAt: new Date().toISOString(),
        ruleVersionNumber: ruleVersion.versionNumber,
        lastVerifiedDate: ruleVersion.lastVerifiedAt,
        sourceUrl,
      };
    }

    const conditionResults: ConditionEvaluationResult[] = [];
    const missingFactKeys: string[] = [];
    let hasFailedMandatory = false;
    let hasUnknownMandatory = false;

    for (const condition of ruleVersion.conditions) {
      const fact = this.getFact(profile, condition.factKey);
      const result = this.evaluateCondition(condition, fact);
      conditionResults.push(result);

      if (result.result === "unknown") {
        missingFactKeys.push(condition.factKey);
        if (condition.mandatory) {
          hasUnknownMandatory = true;
        }
      } else if (result.result === "fail" && condition.mandatory) {
        hasFailedMandatory = true;
      }
    }

    // Determine deterministic outcome
    let outcome: EligibilityOutcome;
    if (hasFailedMandatory) {
      outcome = "likely_not_eligible";
    } else if (hasUnknownMandatory) {
      outcome = "needs_more_information";
    } else {
      outcome = "likely_eligible";
    }

    return {
      id: "assess_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      profileId: profile.id,
      schemeId: ruleVersion.schemeId,
      ruleVersionId: ruleVersion.id,
      outcome,
      conditionResults,
      missingFactKeys: Array.from(new Set(missingFactKeys)),
      evaluatedAt: new Date().toISOString(),
      ruleVersionNumber: ruleVersion.versionNumber,
      lastVerifiedDate: ruleVersion.lastVerifiedAt,
      sourceUrl,
    };
  }

  /**
   * Resolve a small set of documented derived facts without asking the UI to
   * collect the same information twice. Derived facts retain the provenance of
   * their source fact and are still evaluated by the deterministic engine.
   */
  private static getFact(profile: CitizenProfile, factKey: string): any {
    const direct = profile.facts[factKey];
    if (direct) return direct;

    if (factKey === "is_farmer") {
      const occupation = profile.facts.occupation;
      if (occupation && occupation.value !== undefined && occupation.value !== null) {
        const farmerOccupations = ["farmer", "cultivator", "agricultural_worker"];
        return {
          ...occupation,
          key: factKey,
          value: farmerOccupations.includes(String(occupation.value).toLowerCase()),
        };
      }
    }

    return undefined;
  }

  private static evaluateCondition(
    condition: EligibilityCondition,
    fact: any
  ): ConditionEvaluationResult {
    // 1. Missing fact check
    if (!fact || fact.value === undefined || fact.value === null || fact.value === "" || fact.value === "unknown") {
      return {
        conditionId: condition.conditionId,
        result: "unknown",
        factKeyUsed: condition.factKey,
        providedValue: null,
        provenance: fact?.provenance,
        explanationEn: `Information for "${condition.factKey}" is missing. ${condition.explanationEn}`,
        explanationHi: `"${condition.factKey}" की जानकारी उपलब्ध नहीं है। ${condition.explanationHi}`,
        officialReference: condition.officialReference,
        isMandatory: condition.mandatory,
      };
    }

    // 2. Provenance check if required by rule
    if (condition.requiredProvenance && condition.requiredProvenance.length > 0) {
      const factProv: FactProvenance = fact.provenance || "citizen_entered";
      if (!condition.requiredProvenance.includes(factProv)) {
        return {
          conditionId: condition.conditionId,
          result: "unknown",
          factKeyUsed: condition.factKey,
          providedValue: fact.value,
          provenance: factProv,
          explanationEn: `Current information is self-reported (${factProv}). This rule requires verified documentation (${condition.requiredProvenance.join(", ")}).`,
          explanationHi: `वर्तमान जानकारी स्व-घोषित (${factProv}) है। इसके लिए प्रमाणित दस्तावेज़ आवश्यक है।`,
          officialReference: condition.officialReference,
          isMandatory: condition.mandatory,
        };
      }
    }

    const val = fact.value;
    let passes = false;

    // 3. Operator evaluations
    switch (condition.operator) {
      case "equals":
        passes = String(val).trim().toLowerCase() === String(condition.expectedValue).trim().toLowerCase();
        break;

      case "not_equals":
        passes = String(val).trim().toLowerCase() !== String(condition.expectedValue).trim().toLowerCase();
        break;

      case "in":
        if (Array.isArray(condition.expectedValue)) {
          passes = condition.expectedValue.map((v) => String(v).toLowerCase()).includes(String(val).toLowerCase());
        }
        break;

      case "is_true":
        passes = val === true || val === "true" || val === 1 || val === "yes";
        break;

      case "is_false":
        passes = val === false || val === "false" || val === 0 || val === "no";
        break;

      case "age_at_least":
      case "numeric_gte": {
        const num = Number(val);
        passes = !isNaN(num) && num >= Number(condition.expectedValue);
        break;
      }

      case "age_at_most":
      case "numeric_lte": {
        const num = Number(val);
        passes = !isNaN(num) && num <= Number(condition.expectedValue);
        break;
      }

      case "numeric_between": {
        const num = Number(val);
        if (Array.isArray(condition.expectedValue) && condition.expectedValue.length === 2) {
          const [min, max] = condition.expectedValue;
          passes = !isNaN(num) && num >= min && num <= max;
        }
        break;
      }

      case "income_below": {
        // Handle income range objects, e.g. { min: 50000, max: 100000 } or numeric values
        const threshold = Number(condition.expectedValue);
        if (typeof val === "object" && val !== null && "min" in val && "max" in val) {
          const max = Number(val.max);
          const min = Number(val.min);
          if (max <= threshold) {
            passes = true; // Entire range is below threshold
          } else if (min > threshold) {
            passes = false; // Entire range exceeds threshold
          } else {
            // Range crosses the threshold -> uncertainty requires clarification
            return {
              conditionId: condition.conditionId,
              result: "unknown",
              factKeyUsed: condition.factKey,
              providedValue: val,
              provenance: fact.provenance,
              explanationEn: `Estimated income range (₹${min.toLocaleString("en-IN")} - ₹${max.toLocaleString("en-IN")}) crosses the ₹${threshold.toLocaleString("en-IN")} limit. Exact verified income is required.`,
              explanationHi: `अनुमानित आय सीमा (₹${min.toLocaleString("en-IN")} - ₹${max.toLocaleString("en-IN")}) पात्रता सीमा ₹${threshold.toLocaleString("en-IN")} को पार करती है। सटीक आय प्रमाण आवश्यक है।`,
              officialReference: condition.officialReference,
              isMandatory: condition.mandatory,
            };
          }
        } else {
          const num = Number(val);
          passes = !isNaN(num) && num <= threshold;
        }
        break;
      }

      default:
        passes = false;
    }

    return {
      conditionId: condition.conditionId,
      result: passes ? "pass" : "fail",
      factKeyUsed: condition.factKey,
      providedValue: val,
      provenance: fact.provenance,
      explanationEn: passes
        ? `Satisfied: ${condition.explanationEn}`
        : `Not satisfied: ${condition.explanationEn} (Your value: ${typeof val === "object" ? JSON.stringify(val) : val})`,
      explanationHi: passes
        ? `शर्त पूरी हुई: ${condition.explanationHi}`
        : `शर्त पूरी नहीं हुई: ${condition.explanationHi} (आपका विवरण: ${typeof val === "object" ? JSON.stringify(val) : val})`,
      officialReference: condition.officialReference,
      isMandatory: condition.mandatory,
    };
  }
}
