# SAHAYAK — Repository Audit

> Generated: 2026-11-01 | Version: 2.0 | Auditor: SAHAYAK Engineering System

---

## Summary

| Category | Status |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript |
| Backend | Next.js API Routes (Node.js edge-compatible) |
| Database | Development JSON store (`data/sahayak_store.json`) |
| AI Layer | Deterministic source-linked assistant; external LLM adapter not active |
| Auth | Guest session + profile-based auth (`authContext.tsx`) |
| Scheme Data | Canonical public registry generated from legacy and Central/MP source records |
| Tests | Node test suite present; run in a Node-enabled environment |
| Build | Must be verified in a Node-enabled environment |

---

## Directory Structure

```
src/
├── app/
│   ├── api/
│   │   ├── admin/
│   │   │   ├── ingestion/firecrawl/   ← NEW: Firecrawl ingestion API
│   │   │   ├── scan-sources/          ← Source watchdog simulation
│   │   │   └── schemes/coverage/      ← NEW: Geographic coverage API
│   │   ├── assistant/                 ← Conversational AI (Gemini)
│   │   ├── eligibility/assess/        ← Deterministic eligibility (GUEST-BLOCKED)
│   │   ├── notifications/
│   │   │   └── announcements/         ← NEW: Global notification feed
│   │   ├── schemes/[id]/              ← Scheme detail with rule evaluation
│   │   └── states/                    ← NEW: State/UT registry API
│   ├── admin/                         ← Admin dashboard
│   ├── applications/readiness/[id]/   ← Application readiness checker
│   ├── schemes/
│   │   ├── [id]/
│   │   │   ├── page.tsx               ← UPDATED: Guest eligibility guard
│   │   │   └── assistant/page.tsx     ← NEW: Scheme-specific AI assistant
│   └── page.tsx                       ← Landing page
├── components/
│   ├── assistant/InlineQuestionWidget.tsx
│   ├── documents/
│   │   ├── MockDigiLockerModal.tsx
│   │   └── CameraCaptureModal.tsx
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── SharedDeviceBanner.tsx
│   │   └── NotificationBar.tsx        ← NEW: Global announcement bar
│   └── scheme/
│       ├── ConditionResultView.tsx
│       ├── EligibilityBadge.tsx
│       └── ChecklistExporter.tsx
├── lib/
│   ├── auth/authContext.tsx            ← isGuest flag + loginAsGuest()
│   ├── db/
│   │   ├── store.ts                   ← Singleton JSON store + rule versioning
│   │   ├── schemesData.ts             ← 100 verified schemes
│   │   └── geoRegistry.ts             ← NEW: 28 States + 8 UTs registry
│   ├── i18n/                          ← English/Hindi i18n
│   ├── ingestion/
│   │   └── firecrawl.ts               ← NEW: Firecrawl ingestion layer
│   ├── questionnaire/adaptiveSelector.ts
│   ├── rules_engine/engine.ts         ← Deterministic eligibility engine
│   └── theme/ThemeContext.tsx
```

---

## Key Invariants Enforced

### Guest Invariant
- `GET /api/eligibility/assess` with `isGuest=true` → HTTP 401 with `AUTHENTICATION_REQUIRED`
- `/schemes/[id]` with guest session → shows lock icon, no eligibility badge, sign-in CTA
- Guest users see **general eligibility conditions** but never personalised verdicts

### Non-LLM Eligibility Invariant
- All eligibility verdicts flow through `src/lib/rules_engine/engine.ts`
- LLM (Gemini) is used only for chat, guidance, and question translation
- Zero LLM-generated eligibility verdicts

### Data Integrity Invariant
- All scheme rules reference gazette/statutory sources via `officialInfoUrl`
- Firecrawl ingestion always goes through human-approval staging before database write

---

## Known Limitations

| Area | Status | Notes |
|---|---|---|
| Real DigiLocker OAuth | Mock only | Requires MeitY partnership |
| Firecrawl API Key | Optional | Falls back gracefully if not set |
| OCR on uploaded docs | Stub | Backend stub returns synthetic data |
| Production auth | Guest + profile | Full OTP auth needs SMS gateway |
| State schemes (non-MP) | Metadata only | Full rules require state portal partnerships |
