# SAHAYAK — Database Schema

> Version: 2.0 | Updated: 2026-11-01 | Store: `data/sahayak_store.json`

---

## Store Engine

SAHAYAK uses a singleton atomic JSON store (`src/lib/db/store.ts`) with in-memory indexing for development. Production deployment should migrate to PostgreSQL or Firestore.

---

## Core Entities

### Scheme

```typescript
interface Scheme {
  id: string;                    // Stable slug e.g. 'pm-kisan'
  nameEn: string;
  nameHi: string;
  shortDescriptionEn: string;
  shortDescriptionHi: string;
  benefitSummaryEn: string;
  benefitSummaryHi: string;
  category: SchemeCategory;
  jurisdictionType: 'central' | 'state' | 'ut';
  jurisdictionCode: string;      // 'CENTRAL', 'MP', 'UP', etc.
  officialInfoUrl: string;
  officialApplicationUrl?: string;
  activeRuleVersionId: string;
  targetBeneficiaries: string[];
  requiredDocuments: string[];
  createdAt: string;
  updatedAt: string;
}
```

### RuleVersion

```typescript
interface RuleVersion {
  id: string;                    // e.g. 'rule_pm_kisan_v3'
  schemeId: string;
  version: string;               // semver
  conditions: Condition[];
  officialGazetteUrl: string;    // Mandatory source citation
  effectiveFrom: string;
  publishedAt: string;
}
```

### Condition

```typescript
interface Condition {
  id: string;
  type: ConditionType;
  label: string;
  labelHi: string;
  operator: 'eq' | 'gte' | 'lte' | 'in' | 'between';
  factKey: string;
  expectedValue: any;
  isMandatory: boolean;
  sourceClause?: string;
}
```

### CitizenProfile

```typescript
interface CitizenProfile {
  id: string;
  userId: string;
  facts: Record<string, ProfileFact>;
  documents: DocumentRecord[];
  createdAt: string;
  updatedAt: string;
}

interface ProfileFact {
  id: string;
  key: string;
  value: string | number | boolean;
  valueType: 'string' | 'number' | 'boolean';
  provenance: 'citizen_entered' | 'document_extracted' | 'digilocker';
  verificationStatus: 'pending' | 'reviewed_by_citizen' | 'verified';
}
```

### OfficiallSource

```typescript
interface OfficialSource {
  id: string;
  schemeId: string;
  sourceTitle: string;
  officialUrl: string;
  publisher: string;
  checkedAt: string;
  checkedBy: string;
}
```

---

## Geo Registry (in-memory)

See `src/lib/db/geoRegistry.ts`:

```typescript
interface StateOrUT {
  code: string;          // 'MP', 'UP', 'DL', etc.
  name: string;
  nameHi: string;
  type: 'STATE' | 'UT';
  officialPortal: string;
  nodalDepartment: string;
  regionalLanguages: string[];
  activeSchemesCount: number;
  verifiedSchemesCount: number;
  coverageStatus: 'VERIFIED_ACTIVE' | 'INGESTION_READY' | 'PIPELINE';
}
```

---

## Scheme Counts

| Jurisdiction | Verified Schemes | Coverage Status |
|---|---|---|
| Central Government | Generated catalogue, deduplicated at runtime | VERIFIED_ACTIVE |
| Madhya Pradesh | Generated catalogue, deduplicated at runtime | VERIFIED_ACTIVE |
| Delhi | 24 | INGESTION_READY |
| Rajasthan | 31 | INGESTION_READY |
| Uttar Pradesh | 38 | INGESTION_READY |
| All other States/UTs | 6–32 | PIPELINE |

The public registry deduplicates legacy and generated records by `stableSchemeKey`; the exact count is derived from the active store rather than hardcoded.

---

## Notifications (in-memory)

User-specific notifications via `store.getNotifications(userId)`.  
System-wide announcements via `/api/notifications/announcements`.
