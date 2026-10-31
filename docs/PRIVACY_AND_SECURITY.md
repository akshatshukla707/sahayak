# SAHAYAK Privacy & Security Architecture

SAHAYAK is designed with strict data minimization, citizen sovereignty, and privacy safeguards conforming to the Digital Personal Data Protection (DPDP) principles.

---

## 1. Zero Sensitive Credential Storage
- **No Portal Passwords:** SAHAYAK never prompts for or stores credentials to official government portals.
- **No Biometric or OTP Interception:** Authentication and one-time passwords must be entered by the citizen personally.
- **No Automated Payments or Declarations:** All final actions are strictly gated behind manual citizen review.

## 2. Strict Deterministic Rules Engine (Non-LLM)
- In accordance with System Invariant 1 & 2:
  - Screening eligibility is executed purely by a deterministic, typed rules engine.
  - The LLM assistant cannot invent, modify, approve, or override eligibility conditions.
  - LLM capabilities are strictly limited to plain-language translations and grounded knowledge retrieval with official source citations.

## 3. Human Review Gate for Extracted Data (OCR)
- Any document parsed via OCR produces an unverified draft.
- Extracted facts are not committed to the citizen profile until the user verifies and clicks **"Confirm & Update Profile Facts"**.
- Provenance tags distinguish self-reported estimates from citizen-reviewed document facts.

## 4. Household Member Isolation
- Adding an adult family member requires an explicit consent confirmation record.
- Facts and documents are partitioned strictly by member ID.
- An assessment for one family member never assumes or overwrites another member's facts.

## 5. Shared-Device / Kiosk Safe Mode
- Public computer / CSC kiosk users can activate **Shared Device Mode**.
- Features:
  - Session auto-timeout.
  - No persistent caching of identity documents in browser storage.
  - One-click **"Clear All Local Data & Sign Out"** purges all localStorage, session, and cached cookies.
  - Audit logging of session cleanup events.

## 6. Immutable Rule Versioning & Governance
- Official government sources are monitored for content alterations.
- Detected changes create proposed update tasks.
- Administrators review side-by-side JSON diffs.
- Changes cannot activate automatically; approval publishes an immutable rule version with rollback support and full audit trails.
