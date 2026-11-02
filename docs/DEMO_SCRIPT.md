# SAHAYAK Hackathon Demonstration Script

**Persona:** Ram Sevak Patel (46, Farmer in Sehore, Madhya Pradesh) and his spouse Sunita Patel (38).

---

## Complete 20-Step Demonstration Walkthrough

1. **Open SAHAYAK (`http://localhost:3000`):**
   - View the clean, modern landing page with tagline: *"Government Benefits, Made Understandable and Accessible to Everyone."*

2. **Language Switching (Hindi / English):**
   - Click the language selector in the top navbar to toggle between **English** and **हिंदी**.
   - Notice immediate bilingual translation without losing state.

3. **Theme Switching (Light / Dark / System):**
   - Toggle theme options in the navbar. Inspect the obsidian/navy dark theme and clean high-contrast light theme.

4. **Explore Scheme Discovery (`/schemes`):**
    - Browse the canonical verified registry, with Central and Madhya Pradesh schemes.
   - Filter by Category (Agriculture, Housing, Health, Women Empowerment) and Jurisdiction (Central, State).

5. **Deterministic Rule Assessment:**
   - Look at the eligibility outcome badges on scheme cards:
     - PM-KISAN: `Likely Eligible` (Farmer, landholding owned, non-taxpayer)
     - PMAY-G: `Likely Eligible` (Rural kutcha house, income < ₹1.5L)
     - Ladli Behna: `Likely Not Eligible` for Ram Sevak (Gender condition: female required)

6. **Adaptive Questionnaire:**
   - At the top of `/schemes`, answer adaptive questions on the fly (e.g. adjust income range).
   - See immediate, deterministic re-evaluation of scheme eligibility outcomes.

7. **Explainable Eligibility Breakdown (`/schemes/scheme_pm_kisan`):**
   - Open PM-KISAN details.
   - Inspect the condition-by-condition table:
     - Shows satisfied conditions with provenance.
     - Official source gazette citations with publication and verification dates.

8. **Read Aloud (Voice Accessibility):**
   - Click the **"बोलकर सुनाएं / Read Aloud"** button on the scheme card to hear the benefit summary in clear speech.

9. **AI Assistant Multilingual Q&A (`/assistant`):**
   - Ask: *"PM-KISAN के लिए कौन से कागज़ चाहिए?"*
   - Assistant returns the grounded checklist with official source citations.
   - Try clicking quick questions or the microphone for speech-to-text input.

10. **Household Benefit Discovery (`/household`):**
    - Navigate to Household Management.
    - View family members: Ram Sevak Patel (Self) and Sunita Patel (Spouse).
    - Note explicit consent confirmation banner.

11. **Household Member Isolation & Ladli Behna Discovery:**
    - Click **"Assess Schemes For This Member"** on Sunita Patel.
    - Switch to `/schemes`. Notice that for Sunita Patel, **MP Mukhyamantri Ladli Behna Yojana** is now `Likely Eligible`!
    - Demonstrates that household members have distinct facts and are not mixed.

12. **Document Vault & OCR Extraction (`/documents`):**
    - Open Document Vault.
    - View uploaded Land Record (Khasra-Khatoni) and SBI Passbook.
    - Upload a new document (e.g. Income Certificate).

13. **Citizen Verification Gate for OCR:**
    - Notice that newly extracted facts are marked **"Review Pending"**.
    - Click **"Review & Verify OCR"** to open the citizen confirmation modal.
    - Verify fields and click **"Confirm & Update Profile Facts"**.
    - Facts are updated with `document_extracted` and `reviewed_by_citizen` provenance.

14. **Generate Printable PDF Document Checklist:**
    - On any scheme page, click **"Download Document Checklist"**.
    - An official PDF is generated containing required documents, notes, and guidelines.

15. **AI Application Preparation Agent (`/applications/prepare/scheme_pm_kisan`):**
    - Open the Application Preparation workflow.
    - Observe profile-to-form field mapping: 8 fields automatically mapped from verified profile facts.
    - Notice missing fields flagged with amber warnings.

16. **Citizen Self-Declaration:**
    - Review all values, check the citizen self-declaration box, and click **"Open Official Application Portal (Demonstration)"**.

17. **Mock Government Portal Simulation (`/mock-portal/scheme_pm_kisan`):**
    - See the PM-KISAN Farmer Corner demonstration interface.
    - Pre-filled fields populated from citizen profile with provenance tags.
    - Enter the human verification CAPTCHA code.
    - Click **"Submit Application to PM-KISAN Portal"**.
    - Instant acknowledgement number generated: e.g. `PMK-***842`.

18. **Application Tracking Dashboard (`/applications`):**
    - View the visual timeline:
      `Profile Completed → Documents Prepared → Application Drafted → Citizen Verified → Submitted → Under Review`
    - Verify status provenance: `Portal Information Checked by Citizen`.
    - Click **"Add Application Timeline Event"** to record an assisted update.

19. **Admin Portal & Scheme Source Monitoring (`/admin`):**
    - Switch role to **Admin** via the navbar.
    - View detected content changes from official government sources.
    - Inspect the side-by-side JSON/rule diff for PM-KISAN guidelines.
    - Click **"Approve & Activate New Rule Version"**.
    - New immutable rule version v3 is activated and logged to the audit trail!

20. **Shared Device / Kiosk Safe Logout (`/profile`):**
    - Toggle **"Shared Computer / Kiosk Mode"**.
    - Notice the warning banner.
    - Click **"Clear All Local Data & Sign Out"**.
    - Local storage, cache, and session tokens are completely purged.
