# SAHAYAK Official Scheme Sources Registry

Every scheme active in SAHAYAK is backed by authoritative official government sources, publication dates, and explicit verification rules.

---

## 1. PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)
- **Publisher:** Ministry of Agriculture and Farmers Welfare, Government of India
- **Jurisdiction:** Central Government
- **Official Information URL:** [https://pmkisan.gov.in/](https://pmkisan.gov.in/)
- **Official Application URL:** [https://pmkisan.gov.in/RegistrationFormNew.aspx](https://pmkisan.gov.in/RegistrationFormNew.aspx)
- **Source Guidelines:** PM-KISAN Revised Operational Guidelines (March 2024)
- **Last Verified Date:** 2026-10-15
- **Verified Eligibility Criteria:**
  - Engagement in agriculture/farming (`occupation in ['farmer', 'cultivator']`)
  - Documented ownership of cultivable landholding in land records
  - Age >= 18 years
  - Exclusion: Institutional landholders, constitutional post holders, income tax payers

---

## 2. PMAY-G (Pradhan Mantri Awaas Yojana - Gramin)
- **Publisher:** Ministry of Rural Development, Government of India
- **Jurisdiction:** Central Government
- **Official Information URL:** [https://pmayg.nic.in/](https://pmayg.nic.in/)
- **Official Application URL:** [https://awaassoft.nic.in/](https://awaassoft.nic.in/)
- **Source Guidelines:** PMAY-G Implementation Framework & SECC Depository (January 2024)
- **Last Verified Date:** 2026-10-10
- **Verified Eligibility Criteria:**
  - Permanent rural residence (`residence_type == 'rural'`)
  - Living in kutcha dwelling or houseless (`housing_type in ['kutcha', 'homeless']`)
  - No member of the household owns a pucca house in India (`owns_pucca_house == false`)
  - Annual household income <= ₹1,50,000 for rural prioritization

---

## 3. Ayushman Bharat PM-JAY (National Health Protection Scheme)
- **Publisher:** National Health Authority (NHA), Ministry of Health & Family Welfare
- **Jurisdiction:** Central Government
- **Official Information URL:** [https://pmjay.gov.in/](https://pmjay.gov.in/)
- **Official Application URL:** [https://beneficiary.nha.gov.in/](https://beneficiary.nha.gov.in/)
- **Source Guidelines:** Gazette of India Extraordinary / NHA Depository Criteria
- **Last Verified Date:** 2026-10-20
- **Verified Eligibility Criteria:**
  - Depository matching SECC / BPL / Priority Ration Card (`has_ration_card == true`)
  - Household annual income <= ₹2,50,000

---

## 4. NSAP - Indira Gandhi National Old Age Pension Scheme (IGNOAPS)
- **Publisher:** Ministry of Rural Development, Government of India
- **Jurisdiction:** Central Government
- **Official Information URL:** [https://nsap.nic.in/](https://nsap.nic.in/)
- **Official Application URL:** [https://nsap.nic.in/applyScheme.do](https://nsap.nic.in/applyScheme.do)
- **Source Guidelines:** NSAP Official Guidelines Chapter 3
- **Last Verified Date:** 2026-10-05
- **Verified Eligibility Criteria:**
  - Age >= 60 years
  - BPL household membership (`annual_income <= 60000`)

---

## 5. Madhya Pradesh Mukhyamantri Ladli Behna Yojana
- **Publisher:** Women & Child Development Department, Govt of Madhya Pradesh
- **Jurisdiction:** State Government (Madhya Pradesh)
- **Official Information URL:** [https://cmladlibehna.mp.gov.in/](https://cmladlibehna.mp.gov.in/)
- **Official Application URL:** [https://cmladlibehna.mp.gov.in/](https://cmladlibehna.mp.gov.in/)
- **Source Guidelines:** MP Ladli Behna Yojana Gazette Circular (April 2024)
- **Last Verified Date:** 2026-10-25
- **Verified Eligibility Criteria:**
  - Permanent resident of Madhya Pradesh (`state == 'Madhya Pradesh'`)
  - Gender: Female (`gender == 'female'`)
  - Age between 21 and 60 years
  - Annual family income < ₹2,50,000
  - Family agricultural landholding <= 5 acres
  - No income tax payer in family
