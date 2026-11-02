# SAHAYAK — Comprehensive System Design Document

**Product Name:** SAHAYAK  
**Tagline:** Government Benefits, Made Understandable and Accessible to Everyone.  
**System Classification:** Bilingual GovTech / CivicTech prototype with production-oriented boundaries  
**Target Jurisdictions:** Central Government and Madhya Pradesh seeded coverage, with broader jurisdiction metadata  
**Version:** 3.0 (Implementation Study)  
**Date:** November 2026  

> **Implementation note:** The implementation-accurate file map and flowcharts are maintained in [`ARCHITECTURE.md`](ARCHITECTURE.md) and [`PROJECT_STUDY.md`](PROJECT_STUDY.md). Eligibility remains deterministic; Gemini is optional and only assists with grounded conversational wording.

---

## 1. Executive Summary & Product Vision

SAHAYAK is an intelligent, bilingual (Hindi & English), privacy-first digital bridge designed to dismantle the barriers separating ordinary Indian citizens from their statutory welfare entitlements.

The platform addresses the four critical points of friction in public welfare distribution:
1. **Information Asymmetry:** Over 500+ decentralized portals and opaque statutory gazettes are consolidated into a structured, searchable scheme knowledge base.
2. **Eligibility Ambiguity:** Complex legal eligibility conditions are evaluated through a **100% deterministic, non-LLM rules engine** with explainable outcomes.
3. **Application Preparation Friction:** Contextual form field guidance, document verification checklists, and synthetic DigiLocker demo records reduce document confusion.
4. **Digital & Privacy Anxiety:** A strict **zero-credential retention invariant** prevents phishing, identity theft, and data leakage on shared cyber-cafe kiosks.

---

## 2. High-Level System Architecture

```
                                  [ CITIZEN / CSC OPERATOR ]
                                              │
                   ┌──────────────────────────┴──────────────────────────┐
                   ▼                                                     ▼
         [ Mobile / Tablet Web ]                               [ Desktop / Shared Kiosk ]
                   │                                                     │
                   └──────────────────────────┬──────────────────────────┘
                                              │ HTTPS / TLS 1.3
                                              ▼
                        ┌──────────────────────────────────────────┐
                         │        NEXT.JS 16 (APP ROUTER)           │
                        │                                          │
                        │ ┌──────────────────────────────────────┐ │
                        │ │  Global Notification Bar (Real-Time) │ │
                        │ └──────────────────────────────────────┘ │
                        │ ┌──────────────────────────────────────┐ │
                        │ │  Bilingual Navbar & Role Switcher    │ │
                        │ └──────────────────────────────────────┘ │
                        │ ┌──────────────────────────────────────┐ │
                        │ │  Hero AI Assistant & Voice Gateway   │ │
                        │ └──────────────────────────────────────┘ │
                        └─────────────────────┬────────────────────┘
                                              │
               ┌──────────────────────────────┼──────────────────────────────┐
               ▼                              ▼                              ▼
     [ Deterministic Engine ]       [ Grounded AI Assistant ]      [ Document Vault & Demo Vault ]
      - Non-LLM Execution            - Optional Gemini wording      - In-Browser Camera Scanner
     - Condition Evaluation         - Official Source Citations    - Synthetic DigiLocker (5 personas)
     - Explainable Outcomes         - Web Speech API (STT / TTS)   - Citizen Confirmation Draft Gate
      - Missing Fact Identifiers     - Adaptive Chat Questions      - Metadata-only prototype storage
               │                              │                              │
               └──────────────────────────────┼──────────────────────────────┘
                                              │
                                              ▼
                        ┌──────────────────────────────────────────┐
                        │      SECURE SERVICE & API LAYER          │
                        │                                          │
                        │  • /api/eligibility/assess (Guest-Guarded│
                        │  • /api/schemes/[id]/assistant           │
                        │  • /api/notifications/announcements      │
                        │  • /api/states & /api/admin/schemes      │
                        │  • /api/admin/ingestion/firecrawl        │
                        └─────────────────────┬────────────────────┘
                                              │
               ┌──────────────────────────────┼──────────────────────────────┐
               ▼                              ▼                              ▼
     [ Atomic Store Engine ]        [ Geographic Registry ]        [ Firecrawl Ingestion ]
     - data/sahayak_store.json      - 28 States & 8 UTs            - *.gov.in & *.nic.in allowlist
     - Schemes, Rules & Sources     - Portals & Nodal Depts        - robots.txt compliance
     - Audit Trails & Timelines     - Active Scheme Trackers       - Human Review Staging Queue
```

---

## 3. Core Architectural Subsystems

### 3.1 Geographic Registry & Multi-Jurisdiction Scope (`src/lib/db/geoRegistry.ts`)
SAHAYAK provides comprehensive geographic awareness across the entire Republic of India:
- **Central Government:** 50 verified flagship welfare schemes with direct statutory links.
- **Madhya Pradesh:** 50 verified state welfare schemes (e.g., Mukhyamantri Ladli Behna Yojana, Ladli Laxmi, Sambal 2.0, MP Medhavi Chhatravritti).
- **All Other 27 States & 8 Union Territories:** Complete administrative metadata including official government portal URLs, nodal social welfare departments, regional languages, and live coverage counters.

### 3.2 Deterministic Rules Engine (The Non-LLM Invariant)
To prevent legal hallucinations and arbitrary welfare promises:
- **Principle:** AI models **never** determine whether a citizen qualifies for a welfare scheme.
- **Implementation:** Evaluation is executed by `src/lib/rules_engine/engine.ts`, evaluating structured facts against versioned conditions (`eq`, `gte`, `lte`, `in`, `between`).
- **Four Distinct Outcomes:**
  1. `likely_eligible`: All mandatory conditions pass with high confidence.
  2. `likely_ineligible`: At least one mandatory condition fails with a clear explanation.
  3. `insufficient_data`: Essential criteria missing; triggers the Adaptive Questionnaire Engine to query the user.
  4. `rules_need_verification`: Active rule version undergoing statutory gazette review.

### 3.3 Strict Guest Invariant Enforcement
Guests are treated with respect and privacy while safeguarding the integrity of eligibility assessments:
- Guests may freely search schemes, browse rules, view the Mock DigiLocker demonstration, and chat with the AI assistant.
- Guests are **strictly barred** from seeing "Likely Eligible" or pre-calculated qualification badges.
- Backend API (`/api/eligibility/assess`) returns HTTP 401 with `AUTHENTICATION_REQUIRED` if requested by a guest session.
- Frontend displays an explanatory notice: *"Sign in to check your personalized eligibility."*

### 3.4 Conversational AI Assistant & Form Guidance (`/schemes/[id]/assistant`)
- **Model:** Optional server-side Google Gemini API adapter for natural-language wording. It is not used for eligibility decisions, scheme facts, benefits, exclusions, or official links.
- **Form Field Assistance:** Built-in guidance for historically confusing government form fields:
  - **Khasra / Survey Number:** Explained in simple terms with Bhu-Abhilekh portal references.
  - **Aadhaar Seeding / NPCI Mapping:** Distinct from simple bank account linkage; step-by-step instructions for DBT enabling.
  - **Domicile / Mool Niwas Certificate:** Tehsildar issuing procedures and required residency tenures.
  - **Income Certificate:** Family income calculation rules and validity periods.
- **Official Portal Handoff:** Clear deep-links to official portals (`pmkisan.gov.in`, `cmladlibehna.mp.gov.in`) where actual authenticated submissions take place.

### 3.5 Document Intelligence & Mock DigiLocker
- **Camera Capture Modal:** WebRTC in-browser document scanner with real-time frame guide and perspective preview.
- **Mock DigiLocker:** Synthetic demonstration records with 5 stable citizen personas (`DL-DEMO-1001` to `1005`), dummy CAPTCHA, and explicit citizen consent checklists.
- **Citizen Draft Gate:** Document metadata and any provider-returned extraction are treated as unverified until the citizen explicitly reviews and confirms each fact; the prototype does not fabricate OCR facts.

### 3.6 Automated Official Data Ingestion Layer (`src/lib/ingestion/firecrawl.ts`)
- **Engine:** Firecrawl web data acquisition SDK.
- **Allowlist Enforced:** Scrapes are strictly restricted to approved government domains (`*.gov.in`, `*.nic.in`).
- **Human-in-the-Loop Staging:** Scraped content produces draft update proposals (`StagingProposal`) placed in an admin queue. No automated scraper can directly write or modify active scheme rules without administrator verification.

---

## 4. Privacy, Security & Compliance

| Pillar | Implementation Standard |
|---|---|
| **Zero-Credential Retention** | Passwords, Aadhaar OTPs, biometric tokens, and banking PINs are never requested, transmitted, or saved. |
| **Shared Device Protection** | Persistent red banner on kiosk mode with 1-click session purge (`/api/privacy/clear-session`). |
| **Data Portability** | Full JSON machine-readable export of all citizen profile facts (`/api/privacy/export`). |
| **Input Sanitization** | Strict validation of citizen input against XSS, SQLi, and prototype pollution. |
| **Source Grounding** | Every rule version explicitly links to an official gazette notification, act, or circular. |

---

## 5. Verification & Test Suite

The platform includes automated testing validating core business logic:
- `npm test`: 33 automated tests covering conversation grounding, farmer exclusions, rules, portal adapters, robots handling, source validation, and security invariants.
- `npx tsc --noEmit`: 0 TypeScript errors across the complete codebase.
- `npm run build`: Next.js 16 build completing with all static and dynamic routes compiled.
