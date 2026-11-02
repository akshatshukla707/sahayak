# SAHAYAK (सहायक)
### Advanced Multilingual Citizen Scheme Discovery & Application Assistant

> **Tagline:** Government Benefits, Made Understandable and Accessible to Everyone.

**SAHAYAK** is an advanced GovTech platform designed to bridge the digital and linguistic divide for Indian citizens. It empowers citizens to discover welfare schemes, understand eligibility in plain Hindi or English, securely store documents, prepare applications through an AI-guided assistant, and monitor application timelines with verifiable status provenance.

---

## 🌟 Key Features

1. **Intelligent Scheme Discovery Engine:**
   - Evaluates citizen demographic, occupational, and socio-economic facts across Central and State schemes.
   - Adaptive questioning asks only relevant questions to minimize citizen burden.
   - Handles uncertain answers, "I don't know", and bounded income ranges gracefully.

2. **Deterministic & Explainable Eligibility Engine:**
   - **Strict Non-LLM Invariant:** The rules engine is 100% deterministic and rule-based. An LLM is never allowed to guess or hallucinate eligibility.
   - Four distinct screening outcomes:
     - `Likely Eligible` (संभावित रूप से पात्र)
     - `Likely Not Eligible` (संभावित रूप से अपात्र)
     - `More Information Required` (अतिरिक्त जानकारी आवश्यक)
     - `Rules Need Verification` (नियमों का सत्यापन आवश्यक)
   - Every result displays satisfied conditions, failed conditions, missing facts, official rule references, and last-checked dates.

3. **Household Benefit Discovery with Member Isolation:**
   - Add family members (Spouse, Parent, Child, Dependent) with explicit consent.
   - Strict data isolation: Evaluates individual schemes (e.g. Ladli Behna for women, NSAP for seniors, PM-KISAN for farmers) without mixing records.

4. **Grounded Multilingual AI Assistant:**
   - Answers questions in simple Hindi and English.
   - Answers are strictly grounded in verified official guidelines and gazettes with explicit source citations.
   - Clarifies complex government jargon, handles income uncertainty, and offers human escalation routes (CSC / CM Helpline).

5. **Voice-Based Accessibility:**
   - Speech-to-Text (STT) mic input in Hindi (`hi-IN`) and English (`en-IN`).
   - Text-to-Speech (TTS) read-aloud functionality for scheme summaries and eligibility results.

6. **Secure Document Vault & Citizen OCR Verification:**
   - Private document storage for Aadhaar, PAN, Income Certificates, Land Records (Khasra-Khatoni), and Bank Passbooks.
   - OCR extracts details as an **unverified draft**.
   - Mandatory **Citizen Confirmation Modal** before any extracted fact is committed to the profile.
   - Downloadable / printable bilingual PDF Document Checklist.

7. **AI Application Preparation Agent & Mock Government Portal:**
   - Maps verified profile facts to official application form fields.
   - Highlights missing fields requiring manual entry.
    - Interactive demonstration of an official government portal workflow (PM-KISAN Farmer Corner) featuring pre-filled values, CAPTCHA, and explicit citizen declaration.

8. **Application Tracking Dashboard with Status Provenance:**
   - Visual timeline: `Profile Completed → Documents Prepared → Application Drafted → Citizen Verified → Submitted → Under Review → Decision Received`.
   - Every status event attributes its source:
     - `Official Government API`
     - `Portal Information Checked by Citizen`
     - `Citizen-Reported Update`
     - `Assisted Service / CSC Update`

9. **Scheme Update Governance & Source Monitoring:**
   - Monitors official government URLs and detects content changes.
   - Generates proposed rule updates with side-by-side JSON/rule diff.
   - Administrator review: Changes cannot activate without explicit approval.
   - Maintains immutable version history and rollback capabilities.

10. **Privacy & Shared-Device Mode:**
    - Kiosk / shared computer mode with session auto-timeout and zero persistent caching.
    - One-click "Clear All Local Data & Sign Out".
    - Personal data export (JSON) and erasure request workflows.

---

## 🏛️ Initial Verified Scheme Registry

All 5 initial schemes in SAHAYAK have been verified against authoritative official government sources:

| Scheme Name | Jurisdiction | Category | Benefit | Official Source |
| :--- | :--- | :--- | :--- | :--- |
| **PM-KISAN** | Central | Agriculture | ₹6,000 / year in 3 installments | [pmkisan.gov.in](https://pmkisan.gov.in/) |
| **PMAY-G** | Central | Housing | ₹1.2L - ₹1.3L grant for pucca house | [pmayg.nic.in](https://pmayg.nic.in/) |
| **Ayushman Bharat PM-JAY** | Central | Health | Cashless health cover up to ₹5 Lakh/yr | [pmjay.gov.in](https://pmjay.gov.in/) |
| **NSAP (IGNOAPS)** | Central | Social Welfare | Monthly old age pension for 60+ BPL | [nsap.nic.in](https://nsap.nic.in/) |
| **MP Mukhyamantri Ladli Behna** | State (MP) | Women Empowerment | ₹1,250 / month direct transfer | [cmladlibehna.mp.gov.in](https://cmladlibehna.mp.gov.in/) |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js v18+ or v22+
- npm v10+

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
 The assistant always uses the deterministic, source-linked knowledge layer as its authority. An optional server-side Gemini wording adapter can use `GEMINI_API_KEY`; it does not determine eligibility or change official scheme facts.

### 3. Run Automated Tests
Execute the deterministic rules engine test suite:
```bash
npm test
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing the 20-Step Demo Journey

For the implementation architecture, file-by-file study guide, and Mermaid flowcharts, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/PROJECT_STUDY.md`](docs/PROJECT_STUDY.md).

Follow the complete step-by-step evaluation script in [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md):
1. Open the landing page and switch language to **हिंदी**.
2. Toggle between **Light**, **Dark**, and **System** themes.
3. Browse schemes on `/schemes` and inspect the deterministic eligibility outcome badges.
4. Answer adaptive questions to see dynamic outcome recalculation.
5. Click **"बोलकर सुनाएं / Read Aloud"** to test voice synthesis.
6. Open `/assistant` and ask questions in Hindi or English (try speech input!).
7. Go to `/household` and switch evaluation profile to **Sunita Patel** to see **Ladli Behna Yojana** become `Likely Eligible`.
8. Go to `/documents` and confirm draft OCR extractions to update profile facts.
9. Launch the **Application Preparation Agent** for PM-KISAN, review mapped fields, and open the **Mock Portal Simulation** (`/mock-portal/scheme_pm_kisan`).
10. Submit the form, receive reference acknowledgement `PMK-***842`, and inspect the timeline on `/applications`.
11. Switch role to **Admin**, inspect the rule diff on `/admin`, and click **"Approve & Activate New Rule Version"**.
12. Activate **Shared Device Mode** and test one-click data cleanup on `/profile`.

---

## 🔒 Security & Privacy Guarantees

 - **No Passwords Stored:** SAHAYAK never captures portal credentials.
- **No CAPTCHA / OTP Bypass:** Citizens remain in control of all restricted actions.
 - **Strict Data Provenance:** All facts distinguish self-reported estimates from citizen-reviewed documents.
- **Role Isolation:** Citizens, Assisted CSC Operators, and Admins have segregated access.

---

## 📂 Repository Structure

```
├── docs/
│   ├── ARCHITECTURE.md          # System architecture & component topology
│   ├── DEMO_SCRIPT.md           # 20-step walkthrough with synthetic persona
│   ├── SCHEME_SOURCES.md        # Official government sources & gazette citations
│   └── PRIVACY_AND_SECURITY.md  # DPDP compliance & data safeguards
├── src/
│   ├── app/                     # Next.js App Router (Pages & REST API routes)
│   ├── components/              # Reusable UI, Scheme, Assistant, & Vault components
│   └── lib/
│       ├── rules_engine/        # Deterministic rule evaluator (pure TypeScript)
│       ├── questionnaire/       # Adaptive question prioritization algorithm
│       ├── assistant/           # Grounded RAG & voice accessibility
│       ├── portal_adapters/     # Official portal form field mappers
│       ├── db/                  # Persistent store, models, and seed data
│       ├── i18n/                # Hindi and English translation dictionaries
│       ├── theme/               # Dark, Light, and System theme provider
│       └── auth/                # Citizen, CSC Operator, and Admin context
├── tests/
│   └── rules_engine.test.js     # Unit tests for threshold boundaries & range logic
├── Dockerfile                   # Production container definition
├── docker-compose.yml           # Local container orchestration
└── package.json
```

---

## 📜 License
Developed for the National Citizen Scheme Discovery Hackathon. Open-source prototype for digital governance.
