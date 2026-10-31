import { store } from "../db/store";
import { RulesEngine } from "../rules_engine/engine";
import { CitizenProfile, Scheme } from "../db/models";

export interface AssistantMessage {
  id: string;
  sender: "user" | "assistant" | "system";
  contentEn: string;
  contentHi: string;
  timestamp: string;
  sources?: { title: string; url: string; lastChecked: string }[];
  suggestedActions?: { labelEn: string; labelHi: string; url: string }[];
  escalationRequired?: boolean;
}

export class AssistantRAGEngine {
  public static async answerQuestion(
    query: string,
    profile: CitizenProfile,
    language: "en" | "hi" = "en"
  ): Promise<AssistantMessage> {
    const qLower = query.toLowerCase();
    const schemes = store.getSchemes();

    // 1. Eligibility overview question
    if (
      qLower.includes("eligible") ||
      qLower.includes("पात्र") ||
      qLower.includes("qualification") ||
      qLower.includes("which scheme") ||
      qLower.includes("कौन सी योजना")
    ) {
      return this.handleEligibilityQuery(profile, schemes, language);
    }

    // 2. Document requirement question
    if (
      qLower.includes("document") ||
      qLower.includes("कागज़") ||
      qLower.includes("दस्तावेज़") ||
      qLower.includes("certificate") ||
      qLower.includes("praman patra")
    ) {
      return this.handleDocumentQuery(query, schemes, language);
    }

    // 3. Application process question
    if (
      qLower.includes("apply") ||
      qLower.includes("आवेदन") ||
      qLower.includes("process") ||
      qLower.includes("portal") ||
      qLower.includes("how to") ||
      qLower.includes("कैसे करें")
    ) {
      return this.handleApplicationQuery(query, schemes, language);
    }

    // 4. Unknown income / near-threshold question
    if (
      qLower.includes("income") ||
      qLower.includes("आय") ||
      qLower.includes("unknown") ||
      qLower.includes("नहीं पता") ||
      qLower.includes("kamai")
    ) {
      return {
        id: "msg_" + Date.now(),
        sender: "assistant",
        contentEn: `If your exact household income is not known, SAHAYAK allows you to select an approximate income range for initial screening. 

**Important Rules Regarding Income:**
1. A self-reported estimate is only used for preliminary discovery.
2. Official government sanctioning requires a certified Income Certificate issued by your local Tehsildar / Revenue Authority or an active BPL / Priority Ration Card.
3. If your estimated range crosses a scheme threshold (for example, ₹2.5 Lakh for Ladli Behna or ₹1.5 Lakh for PMAY-G), our rules engine marks the result as **"More Information Required"** rather than assuming you are ineligible.

You can upload your official Income Certificate in the **Document Vault** to verify your details.`,
        contentHi: `यदि आपकी सटीक पारिवारिक आय ज्ञात नहीं है, तो सहायक (SAHAYAK) आपको प्रारंभिक जांच के लिए एक अनुमानित आय सीमा चुनने की अनुमति देता है।

**आय संबंधी महत्वपूर्ण नियम:**
1. स्व-घोषित अनुमान केवल प्रारंभिक योजना खोज के लिए उपयोग किया जाता है।
2. आधिकारिक सरकारी लाभ प्राप्त करने के लिए स्थानीय तहसीलदार / राजस्व अधिकारी द्वारा जारी प्रमाणित आय प्रमाण पत्र या सक्रिय राशन कार्ड आवश्यक होता है।
3. यदि आपका अनुमानित दायरा योजना की सीमा (जैसे लाड़ली बहना के लिए ₹2.5 लाख या पीएमएवाई-जी के लिए ₹1.5 लाख) के आसपास है, तो हमारा नियम इंजन आपको अपात्र मानने के बजाय **"अतिरिक्त जानकारी आवश्यक"** दिखाता है।

सत्यापन के लिए आप अपना आय प्रमाण पत्र **दस्तावेज़ वॉल्ट** में अपलोड कर सकते हैं।`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "Ministry of Rural Development & State Revenue Guidelines",
            url: "https://pmayg.nic.in/",
            lastChecked: "2026-10-15",
          },
        ],
        suggestedActions: [
          { labelEn: "Upload Income Certificate", labelHi: "आय प्रमाण पत्र अपलोड करें", url: "/documents" },
          { labelEn: "Update Profile Facts", labelHi: "प्रोफ़ाइल विवरण अपडेट करें", url: "/profile" },
        ],
      };
    }

    // 5. Application rejection / correction / grievance question
    if (
      qLower.includes("reject") ||
      qLower.includes("अस्वीकृत") ||
      qLower.includes("निरस्त") ||
      qLower.includes("correct") ||
      qLower.includes("सुधार") ||
      qLower.includes("grivance") ||
      qLower.includes("शिकायत")
    ) {
      return {
        id: "msg_" + Date.now(),
        sender: "assistant",
        contentEn: `**If your government scheme application was rejected or requires correction:**

1. **Check Rejection Reason:** On official portals like PM-KISAN or PMAY-G, check the "Beneficiary Status" page to find the specific rejection code (e.g., Land Record Mismatch, Inactive Bank DBT, or Duplicate Aadhaar).
2. **Online Correction Window:** Most schemes offer an online correction window (e.g. "Edit Aadhaar Failure Records" or "Name Correction as per Aadhaar" in PM-KISAN Farmer Corner).
3. **Common Service Centre (CSC) Help:** Visit your local CSC or Village Revenue Officer (Patwari) with your original land records, Aadhaar, and bank passbook.
4. **Official Grievance Portals:** You can lodge a formal grievance on the central CPGRAMS portal (\`pgportal.gov.in\`) or state CM Helpline (such as MP CM Helpline 181).`,
        contentHi: `**यदि आपका सरकारी आवेदन अस्वीकृत हुआ है या उसमें सुधार की आवश्यकता है:**

1. **अस्वीकृति का कारण जांचें:** पीएम-किसान या आवास सॉफ्ट पोर्टल पर "लाभार्थी स्थिति (Beneficiary Status)" में जाकर अस्वीकृति का कारण देखें (जैसे खसरा त्रुटि, बैंक खाते में डीबीटी सक्रिय न होना, या नाम का अंतर)।
2. **ऑनलाइन सुधार सुविधा:** अधिकांश पोर्टलों पर सुधार का विकल्प उपलब्ध रहता है (जैसे पीएम-किसान में 'Edit Aadhaar Failure Records')।
3. **सीएससी (CSC) या पटवारी से संपर्क:** अपने मूल भूमि दस्तावेज, आधार और बैंक पासबुक लेकर नजदीकी ग्राहक सेवा केंद्र या पटवारी से मिलें।
4. **आधिकारिक शिकायत निवारण:** आप केंद्रीय CPGRAMS पोर्टल (\`pgportal.gov.in\`) या राज्य के सीएम हेल्पलाइन (जैसे मध्य प्रदेश 181) पर शिकायत दर्ज कर सकते हैं।`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "National Grievance Redressal Mechanism & Official Portals",
            url: "https://pgportal.gov.in/",
            lastChecked: "2026-10-20",
          },
        ],
        escalationRequired: true,
      };
    }

    // 6. Specific scheme queries (e.g., Ladli Behna, PM-KISAN, Ayushman, PMAY)
    for (const s of schemes) {
      if (
        qLower.includes(s.stableSchemeKey.toLowerCase()) ||
        qLower.includes(s.nameEn.toLowerCase()) ||
        qLower.includes(s.nameHi.toLowerCase()) ||
        (s.stableSchemeKey === "PM-KISAN" && (qLower.includes("kisan") || qLower.includes("किसान"))) ||
        (s.stableSchemeKey === "MP-LADLI-BEHNA" && (qLower.includes("ladli") || qLower.includes("लाड़ली"))) ||
        (s.stableSchemeKey === "AB-PMJAY" && (qLower.includes("ayushman") || qLower.includes("आयुष्मान") || qLower.includes("health card")))
      ) {
        return this.handleSingleSchemeDetails(s, profile, language);
      }
    }

    // 7. General fallback with grounded official references
    return {
      id: "msg_" + Date.now(),
      sender: "assistant",
      contentEn: `I can assist you with verified criteria, documents, and application steps for major Central and State welfare schemes, including:
- **PM-KISAN** (Pradhan Mantri Kisan Samman Nidhi)
- **PMAY-G** (Pradhan Mantri Awaas Yojana - Gramin)
- **Ayushman Bharat PM-JAY** (Health Insurance up to ₹5 Lakh)
- **NSAP** (National Old Age Pension Scheme)
- **MP Mukhyamantri Ladli Behna Yojana** (₹1,250/month for women in MP)

Feel free to ask questions like:
- *"Am I eligible for PM-KISAN?"*
- *"What documents do I need for Ayushman Card?"*
- *"How do I apply for Ladli Behna Yojana?"*`,
      contentHi: `मैं आपको प्रमुख केंद्रीय और राज्य कल्याणकारी योजनाओं के सत्यापित नियमों, आवश्यक कागज़ातों और आवेदन प्रक्रियाओं में मदद कर सकता हूँ:
- **पीएम-किसान** (प्रधानमंत्री किसान सम्मान निधि)
- **पीएमएवाई-जी** (प्रधानमंत्री आवास योजना - ग्रामीण)
- **आयुष्मान भारत पीएम-जय** (₹5 लाख तक का स्वास्थ्य बीमा)
- **एनएसएपी** (राष्ट्रीय वृद्धावस्था पेंशन योजना)
- **मध्य प्रदेश लाड़ली बहना योजना** (महिलाओं के लिए ₹1,250 प्रतिमाह)

आप मुझसे इस तरह के प्रश्न पूछ सकते हैं:
- *"क्या मैं पीएम-किसान के लिए पात्र हूँ?"*
- *"आयुष्मान कार्ड के लिए कौन से दस्तावेज़ चाहिए?"*
- *"लाड़ली बहना योजना में आवेदन कैसे करें?"*`,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: "National Government Services Portal & State Gazette",
          url: "https://services.india.gov.in/",
          lastChecked: "2026-10-25",
        },
      ],
      suggestedActions: [
        { labelEn: "Run Eligibility Check", labelHi: "पात्रता जांचें", url: "/schemes" },
        { labelEn: "View Document Vault", labelHi: "दस्तावेज़ वॉल्ट देखें", url: "/documents" },
      ],
    };
  }

  private static handleEligibilityQuery(
    profile: CitizenProfile,
    schemes: Scheme[],
    language: "en" | "hi"
  ): AssistantMessage {
    const eligibleSchemes: string[] = [];
    const needInfoSchemes: string[] = [];

    for (const scheme of schemes) {
      const rule = store.getRuleVersion(scheme.activeRuleVersionId);
      if (rule) {
        const assessment = RulesEngine.evaluateScheme({
          profile,
          ruleVersion: rule,
          sourceUrl: scheme.officialInfoUrl,
        });

        if (assessment.outcome === "likely_eligible") {
          eligibleSchemes.push(language === "hi" ? scheme.nameHi : scheme.nameEn);
        } else if (assessment.outcome === "needs_more_information") {
          needInfoSchemes.push(language === "hi" ? scheme.nameHi : scheme.nameEn);
        }
      }
    }

    let enMsg = `Based on your profile facts evaluated by our deterministic rules engine:\n\n`;
    if (eligibleSchemes.length > 0) {
      enMsg += `✅ **Likely Eligible Schemes:**\n${eligibleSchemes.map((s) => `- ${s}`).join("\n")}\n\n`;
    }
    if (needInfoSchemes.length > 0) {
      enMsg += `ℹ️ **Schemes Requiring More Information:**\n${needInfoSchemes.map((s) => `- ${s}`).join("\n")}\n\n`;
    }
    enMsg += `*Note: Screening is based on verified official criteria. Final sanction is subject to official government verification.*`;

    let hiMsg = `हमारे नियम-आधारित इंजन द्वारा आपकी प्रोफ़ाइल की जांच के अनुसार:\n\n`;
    if (eligibleSchemes.length > 0) {
      hiMsg += `✅ **संभावित रूप से पात्र योजनाएं:**\n${eligibleSchemes.map((s) => `- ${s}`).join("\n")}\n\n`;
    }
    if (needInfoSchemes.length > 0) {
      hiMsg += `ℹ️ **जिन योजनाओं के लिए अतिरिक्त जानकारी आवश्यक है:**\n${needInfoSchemes.map((s) => `- ${s}`).join("\n")}\n\n`;
    }
    hiMsg += `*ध्यान दें: यह परिणाम सत्यापित आधिकारिक नियमों पर आधारित है। अंतिम स्वीकृति सरकारी जांच के उपरांत ही दी जाती है।*`;

    return {
      id: "msg_" + Date.now(),
      sender: "assistant",
      contentEn: enMsg,
      contentHi: hiMsg,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: "SAHAYAK Deterministic Rules Engine Evaluator",
          url: "https://services.india.gov.in/",
          lastChecked: "2026-10-31",
        },
      ],
      suggestedActions: [
        { labelEn: "View Detailed Breakdown", labelHi: "विस्तृत विवरण देखें", url: "/schemes" },
        { labelEn: "Complete Missing Facts", labelHi: "अधूरी जानकारी पूरी करें", url: "/schemes" },
      ],
    };
  }

  private static handleDocumentQuery(
    query: string,
    schemes: Scheme[],
    language: "en" | "hi"
  ): AssistantMessage {
    const docMap: Record<string, { en: string; hi: string }> = {
      aadhaar_card: { en: "Aadhaar Card (Supporting ID - biometric unmasked)", hi: "आधार कार्ड (पहचान हेतु)" },
      bank_passbook: { en: "Bank Passbook with active DBT / Aadhaar seeding", hi: "डीबीटी/आधार लिंक बैंक पासबुक" },
      income_certificate: { en: "Income Certificate issued by Revenue Authority / Tehsildar", hi: "राजस्व अधिकारी/तहसीलदार द्वारा जारी आय प्रमाण पत्र" },
      domicile_certificate: { en: "Domicile / State Residence Certificate", hi: "मूल निवास प्रमाण पत्र" },
      land_record: { en: "Land Record (Khasra-Khatoni / RoR)", hi: "भूमि अभिलेख (खसरा-खतौनी / भू-अभिलेख)" },
      caste_certificate: { en: "Caste / Category Certificate (if applicable)", hi: "जाति / श्रेणी प्रमाण पत्र (यदि लागू हो)" },
    };

    return {
      id: "msg_" + Date.now(),
      sender: "assistant",
      contentEn: `**Commonly Required Documents for Government Schemes:**

1. **Identity & Address:** Aadhaar Card, Voter ID, or Domicile Certificate.
2. **Bank Details:** Bank Passbook showing Account Number & IFSC code with active Direct Benefit Transfer (DBT) enabled.
3. **Income Proof:** Official Income Certificate from the Tehsildar (required for PMAY-G, Ladli Behna, NSAP).
4. **Land Records:** Current Khasra-Khatoni revenue extract (mandatory for PM-KISAN).

You can upload your documents in the **Document Vault**. Our system extracts details as an unverified draft and asks for your review before saving.`,
      contentHi: `**सरकारी योजनाओं के लिए सामान्यतः आवश्यक दस्तावेज़:**

1. **पहचान एवं निवास:** आधार कार्ड, मतदाता पहचान पत्र, या मूल निवास प्रमाण पत्र।
2. **बैंक खाता विवरण:** बैंक पासबुक (खाता संख्या और IFSC कोड स्पष्ट हो) जिसमें डीबीटी (DBT) सक्रिय हो।
3. **आय प्रमाण:** तहसीलदार द्वारा जारी आधिकारिक आय प्रमाण पत्र (पीएमएवाई-जी, लाड़ली बहना, वृद्धावस्था पेंशन हेतु आवश्यक)।
4. **भूमि रिकॉर्ड:** वर्तमान खसरा-खतौनी नकल (पीएम-किसान योजना के लिए अनिवार्य)।

आप अपने दस्तावेज़ **दस्तावेज़ वॉल्ट** में अपलोड कर सकते हैं। हमारी प्रणाली विवरण को एक प्रारूप के रूप में निकालती है और आपकी पुष्टि के बाद ही सहेजती है।`,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: "Ministry of Electronics and Information Technology (MeitY) & UIDAI",
          url: "https://uidai.gov.in/",
          lastChecked: "2026-10-25",
        },
      ],
      suggestedActions: [
        { labelEn: "Open Document Vault", labelHi: "दस्तावेज़ वॉल्ट खोलें", url: "/documents" },
        { labelEn: "Download Checklist PDF", labelHi: "चेकलिस्ट PDF डाउनलोड करें", url: "/documents" },
      ],
    };
  }

  private static handleApplicationQuery(
    query: string,
    schemes: Scheme[],
    language: "en" | "hi"
  ): AssistantMessage {
    return {
      id: "msg_" + Date.now(),
      sender: "assistant",
      contentEn: `**Step-by-Step Application Guidance:**

1. **Select Scheme:** Choose your scheme from the SAHAYAK Scheme Discovery catalog.
2. **Review Eligibility:** Review the deterministic conditions to make sure mandatory requirements are satisfied.
3. **Prepare Required Documents:** Check the document checklist in your Document Vault.
4. **Use Application Preparation Agent:** SAHAYAK will map your verified profile facts to the official portal fields so you don't have to re-type information.
5. **Field Review & Self-Declaration:** Inspect every mapped value and manually enter any missing fields.
6. **Citizen-Controlled Submission:** Complete authentication, CAPTCHA, and final submission yourself on the official portal.
7. **Record Reference for Tracking:** Save your reference acknowledgement number in SAHAYAK to track timeline updates.`,
      contentHi: `**चरणबद्ध आवेदन मार्गदर्शन:**

1. **योजना चुनें:** सहायक योजना सूची से अपनी संबंधित योजना चुनें।
2. **पात्रता की समीक्षा करें:** सुनिश्चित करें कि सभी अनिवार्य शर्तें पूरी हो रही हैं।
3. **कागज़ात तैयार रखें:** दस्तावेज़ वॉल्ट में योजना अनुसार चेकलिस्ट देखें।
4. **आवेदन तैयारी सहायक का उपयोग:** सहायक आपके प्रोफ़ाइल विवरण को सरकारी फॉर्म के फ़ील्ड्स से मिलाएगा ताकि दोबारा लिखना न पड़े।
5. **समीक्षा एवं स्व-घोषणा:** प्रत्येक विवरण की जांच करें और बची हुई जानकारी स्वयं भरें।
6. **नागरिक द्वारा सुरक्षित जमा:** पोर्टल पर प्रमाणीकरण, कैप्चा और अंतिम सबमिशन आप स्वयं करें।
7. **ट्रैकिंग हेतु संदर्भ संख्या दर्ज करें:** रसीद नंबर सहायक में जोड़ें ताकि आप समय पर अपडेट देख सकें।`,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: "National Portal of India - Citizen Services Flow",
          url: "https://www.india.gov.in/",
          lastChecked: "2026-10-25",
        },
      ],
      suggestedActions: [
        { labelEn: "Explore Schemes", labelHi: "योजनाएं खोजें", url: "/schemes" },
        { labelEn: "Application Prep Workflow", labelHi: "आवेदन तैयारी वर्कफ़्लो", url: "/applications" },
      ],
    };
  }

  private static handleSingleSchemeDetails(
    scheme: Scheme,
    profile: CitizenProfile,
    language: "en" | "hi"
  ): AssistantMessage {
    const rule = store.getRuleVersion(scheme.activeRuleVersionId);
    let assessmentSummaryEn = "";
    let assessmentSummaryHi = "";

    if (rule) {
      const assessment = RulesEngine.evaluateScheme({
        profile,
        ruleVersion: rule,
        sourceUrl: scheme.officialInfoUrl,
      });

      if (assessment.outcome === "likely_eligible") {
        assessmentSummaryEn = "Your current profile appears **Likely Eligible**.";
        assessmentSummaryHi = "आपकी वर्तमान प्रोफ़ाइल **संभावित रूप से पात्र** दिखाई देती है।";
      } else if (assessment.outcome === "needs_more_information") {
        assessmentSummaryEn = `More information required for: ${assessment.missingFactKeys.join(", ")}.`;
        assessmentSummaryHi = `अतिरिक्त जानकारी आवश्यक: ${assessment.missingFactKeys.join(", ")}।`;
      } else {
        assessmentSummaryEn = "Your current profile indicates some mandatory conditions are not met.";
        assessmentSummaryHi = "वर्तमान प्रोफ़ाइल के अनुसार कुछ अनिवार्य शर्तें पूरी नहीं हो रही हैं।";
      }
    }

    return {
      id: "msg_" + Date.now(),
      sender: "assistant",
      contentEn: `### ${scheme.nameEn}

**Benefit:** ${scheme.benefitSummaryEn}

**Eligibility Screening:** ${assessmentSummaryEn}

**Required Documents:**
${scheme.requiredDocuments.map((d) => `- ${d.replace("_", " ").toUpperCase()}`).join("\n")}

**Application Route:** ${scheme.applicationRouteDescriptionEn}

**Official Portal:** [${scheme.officialInfoUrl}](${scheme.officialInfoUrl})`,
      contentHi: `### ${scheme.nameHi}

**योजना का लाभ:** ${scheme.benefitSummaryHi}

**पात्रता स्थिति:** ${assessmentSummaryHi}

**आवश्यक दस्तावेज़:**
${scheme.requiredDocuments.map((d) => `- ${d.replace("_", " ").toUpperCase()}`).join("\n")}

**आवेदन का माध्यम:** ${scheme.applicationRouteDescriptionHi}

**आधिकारिक पोर्टल:** [${scheme.officialInfoUrl}](${scheme.officialInfoUrl})`,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: `${scheme.nameEn} Official Portal & Gazette`,
          url: scheme.officialInfoUrl,
          lastChecked: rule?.lastVerifiedAt || "2026-10-25",
        },
      ],
      suggestedActions: [
        { labelEn: "Start Application Prep", labelHi: "आवेदन तैयारी शुरू करें", url: `/applications/prepare/${scheme.id}` },
        { labelEn: "View Scheme Details", labelHi: "योजना का पूरा विवरण", url: `/schemes/${scheme.id}` },
      ],
    };
  }
}
