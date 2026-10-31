# SAHAYAK — Eligibility Engine

> Version: 2.0 | Updated: 2026-11-01

---

## Core Principle

**The eligibility engine is 100% deterministic.** No LLM or probabilistic model participates in eligibility verdicts. The LLM is used only for conversational guidance, question translation, and form field explanations.

---

## Architecture

```
CitizenProfile → RulesEngine.evaluateScheme() → EligibilityVerdict

Where:
  CitizenProfile: { facts: ProfileFact[], documents: DocumentRecord[] }
  RuleVersion:    { conditions: Condition[], sourceGazetteUrl: string, version: string }
  EligibilityVerdict: {
    outcome: 'likely_eligible' | 'likely_ineligible' | 'insufficient_data',
    conditionResults: ConditionResult[],
    missingFactKeys: string[],
    confidence: number
  }
```

---

## Rule Condition Types

| Type | Description | Example |
|---|---|---|
| `age_range` | Min/max age in years | `18 <= age <= 60` |
| `income_ceiling` | Annual family income ≤ threshold | `income <= 120000` |
| `gender` | Required gender | `gender == 'female'` |
| `category` | Caste category match | `category in [SC, ST, OBC]` |
| `land_holding` | Agricultural land in acres | `land_acres <= 5` |
| `occupation` | Employment/occupation type | `occupation == 'farmer'` |
| `residence_state` | State/UT code | `state == 'MP'` |
| `ration_card_type` | BPL/AAY/PHH | `ration_card == 'BPL'` |
| `disability` | Has registered disability | `disability_pct >= 40` |
| `education` | Education level | `education == 'below_10th'` |

---

## Guest Invariant

```typescript
// src/app/api/eligibility/assess/route.ts
if (isGuest === true || profileId === 'GUEST') {
  return NextResponse.json({
    status: 'AUTHENTICATION_REQUIRED',
    message: 'Sign in to check your personalised eligibility...',
  }, { status: 401 });
}
```

This guard is enforced at:
1. The API route (`/api/eligibility/assess`)
2. The scheme detail page (`/schemes/[id]`) — UI shows lock + sign-in CTA
3. The `EligibilityBadge` component — renders nothing for guests

---

## Rule Versioning

Every rule set has a semantic version and points to its authoritative gazette source:

```json
{
  "id": "rule_pm_kisan_v3",
  "version": "3.0.0",
  "schemeId": "pm-kisan",
  "officialGazetteUrl": "https://pmkisan.gov.in",
  "conditions": [...],
  "effectiveFrom": "2026-02-01",
  "publishedAt": "2026-01-15"
}
```

When a new gazette notification changes a condition, a new rule version is created. Old versions are preserved for audit.

---

## Outcome Definitions

| Outcome | Meaning |
|---|---|
| `likely_eligible` | All known conditions pass with provided facts |
| `likely_ineligible` | At least one hard condition fails |
| `insufficient_data` | One or more required facts are missing |
| `rules_need_verification` | No active rule version found for scheme |

> **Note:** "Likely" is used deliberately. SAHAYAK is a guidance platform. Official eligibility is determined by the government at the time of application.

---

## Adding a New Scheme Rule

1. Add scheme to `src/lib/db/schemesData.ts` with `activeRuleVersionId`.
2. Add rule version to `generateCentralSchemes()` or `generateMadhyaPradeshSchemes()`.
3. Verify conditions reference real gazette citation in `officialGazetteUrl`.
4. Run `npm test` to verify engine evaluates correctly.
5. Submit PR for review before merging to `main`.

