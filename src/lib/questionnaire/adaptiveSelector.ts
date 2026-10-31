import { CitizenProfile, SchemeRuleVersion } from "../db/models";

export interface QuestionDefinition {
  id: string;
  factKey: string;
  textEn: string;
  textHi: string;
  whyNeededEn: string;
  whyNeededHi: string;
  type: "text" | "number" | "boolean" | "select" | "income_range";
  options?: { value: any; labelEn: string; labelHi: string }[];
  affectsSchemes: string[]; // scheme stable keys
  sensitivityLevel: "low" | "medium" | "high";
}

export const questionDefinitions: QuestionDefinition[] = [
  {
    id: "q_state",
    factKey: "state",
    textEn: "Which state is your permanent residence located in?",
    textHi: "आप किस राज्य के स्थायी निवासी हैं?",
    whyNeededEn: "Many welfare schemes (such as Ladli Behna Yojana in MP) are specific to particular states.",
    whyNeededHi: "कई योजनाएं (जैसे मध्य प्रदेश की लाड़ली बहना योजना) केवल विशिष्ट राज्य के निवासियों के लिए होती हैं।",
    type: "select",
    options: [
      { value: "Madhya Pradesh", labelEn: "Madhya Pradesh", labelHi: "मध्य प्रदेश" },
      { value: "Uttar Pradesh", labelEn: "Uttar Pradesh", labelHi: "उत्तर प्रदेश" },
      { value: "Bihar", labelEn: "Bihar", labelHi: "बिहार" },
      { value: "Rajasthan", labelEn: "Rajasthan", labelHi: "राजस्थान" },
      { value: "Maharashtra", labelEn: "Maharashtra", labelHi: "महाराष्ट्र" },
      { value: "Other", labelEn: "Other State / UT", labelHi: "अन्य राज्य / केंद्र शासित प्रदेश" },
    ],
    affectsSchemes: ["MP-LADLI-BEHNA"],
    sensitivityLevel: "low",
  },
  {
    id: "q_residence_type",
    factKey: "residence_type",
    textEn: "Do you live in a rural (village) or urban (city/town) area?",
    textHi: "आप ग्रामीण (गांव) या शहरी (शहर/कस्बा) क्षेत्र में रहते हैं?",
    whyNeededEn: "Schemes like PMAY-G are exclusively dedicated to rural citizens.",
    whyNeededHi: "पीएमएवाई-जी (PMAY-G) जैसी योजनाएं विशेष रूप से ग्रामीण नागरिकों के लिए हैं।",
    type: "select",
    options: [
      { value: "rural", labelEn: "Rural (Village)", labelHi: "ग्रामीण (गांव)" },
      { value: "urban", labelEn: "Urban (City / Town)", labelHi: "शहरी (शहर / कस्बा)" },
    ],
    affectsSchemes: ["PMAY-G"],
    sensitivityLevel: "low",
  },
  {
    id: "q_occupation",
    factKey: "occupation",
    textEn: "What is your primary occupation or source of livelihood?",
    textHi: "आपका मुख्य व्यवसाय या आजीविका का साधन क्या है?",
    whyNeededEn: "Agricultural income support schemes (PM-KISAN) require farming as the primary engagement.",
    whyNeededHi: "कृषि सम्मान निधि (PM-KISAN) के लिए मुख्य रूप से किसान होना अनिवार्य है।",
    type: "select",
    options: [
      { value: "farmer", labelEn: "Farmer / Agricultural Cultivator", labelHi: "किसान / कृषक" },
      { value: "agricultural_worker", labelEn: "Agricultural Labourer", labelHi: "खेतिहर मजदूर" },
      { value: "daily_wage", labelEn: "Daily Wage Worker / Artisan", labelHi: "दैनिक वेतन भोगी / कारीगर" },
      { value: "self_employed", labelEn: "Small Business / Self-Employed", labelHi: "छोटा व्यवसाय / स्वरोजगार" },
      { value: "salaried_private", labelEn: "Private Salaried Employee", labelHi: "निजी कर्मचारी" },
      { value: "homemaker", labelEn: "Homemaker", labelHi: "गृहिणी" },
      { value: "student", labelEn: "Student", labelHi: "विद्यार्थी" },
      { value: "retired", labelEn: "Retired / Senior Citizen", labelHi: "सेवानिवृत्त / वरिष्ठ नागरिक" },
    ],
    affectsSchemes: ["PM-KISAN"],
    sensitivityLevel: "low",
  },
  {
    id: "q_owns_cultivable_land",
    factKey: "owns_cultivable_land",
    textEn: "Do you or your family own cultivable agricultural land registered in land records?",
    textHi: "क्या आपके या आपके परिवार के नाम राजस्व रिकॉर्ड में कृषि योग्य भूमि दर्ज है?",
    whyNeededEn: "PM-KISAN requires documented ownership of cultivable agricultural land.",
    whyNeededHi: "पीएम-किसान योजना के लिए किसान के नाम पर कृषि योग्य भूमि का मालिकाना हक आवश्यक है।",
    type: "boolean",
    affectsSchemes: ["PM-KISAN"],
    sensitivityLevel: "low",
  },
  {
    id: "q_land_holding_acres",
    factKey: "land_holding_acres",
    textEn: "How much agricultural land do you own (in acres)?",
    textHi: "आपके पास कुल कितनी कृषि भूमि है (एकड़ में)?",
    whyNeededEn: "State schemes such as Ladli Behna require landholding to be 5 acres or less.",
    whyNeededHi: "लाड़ली बहना जैसी योजनाओं में कृषि भूमि 5 एकड़ या उससे कम होना आवश्यक है।",
    type: "number",
    affectsSchemes: ["MP-LADLI-BEHNA"],
    sensitivityLevel: "low",
  },
  {
    id: "q_annual_income",
    factKey: "annual_income",
    textEn: "What is your approximate annual household income?",
    textHi: "आपकी अनुमानित वार्षिक पारिवारिक आय कितनी है?",
    whyNeededEn: "Most welfare benefits specify maximum income thresholds to target economically weaker citizens.",
    whyNeededHi: "अधिकांश कल्याणकारी योजनाओं में आर्थिक रूप से कमजोर परिवारों के लिए आय सीमा तय होती है।",
    type: "income_range",
    options: [
      { value: { min: 0, max: 50000 }, labelEn: "Below ₹50,000 / year", labelHi: "₹50,000 प्रति वर्ष से कम" },
      { value: { min: 50000, max: 100000 }, labelEn: "₹50,000 - ₹1,00,000 / year", labelHi: "₹50,000 - ₹1,00,000 प्रति वर्ष" },
      { value: { min: 100000, max: 150000 }, labelEn: "₹1,00,000 - ₹1,50,000 / year", labelHi: "₹1,00,000 - ₹1,50,000 प्रति वर्ष" },
      { value: { min: 150000, max: 250000 }, labelEn: "₹1,50,000 - ₹2,50,000 / year", labelHi: "₹1,50,000 - ₹2,50,000 प्रति वर्ष" },
      { value: { min: 250000, max: 500000 }, labelEn: "₹2,50,000 - ₹5,00,000 / year", labelHi: "₹2,50,000 - ₹5,00,000 प्रति वर्ष" },
      { value: { min: 500000, max: 10000000 }, labelEn: "Above ₹5,00,000 / year", labelHi: "₹5,00,000 प्रति वर्ष से अधिक" },
      { value: "unknown", labelEn: "I don't know / Not sure", labelHi: "मुझे नहीं पता / निश्चित नहीं" },
    ],
    affectsSchemes: ["PMAY-G", "AB-PMJAY", "NSAP-IGNOAPS", "MP-LADLI-BEHNA"],
    sensitivityLevel: "medium",
  },
  {
    id: "q_is_taxpayer",
    factKey: "is_taxpayer",
    textEn: "Does any member of your household pay Income Tax?",
    textHi: "क्या आपके परिवार का कोई भी सदस्य आयकर (Income Tax) देता है?",
    whyNeededEn: "Income tax paying families are legally excluded from targeted assistance schemes.",
    whyNeededHi: "आयकर दाता परिवारों को इन लक्षित कल्याणकारी योजनाओं से वैधानिक रूप से बाहर रखा गया है।",
    type: "boolean",
    affectsSchemes: ["PM-KISAN", "MP-LADLI-BEHNA"],
    sensitivityLevel: "low",
  },
  {
    id: "q_housing_type",
    factKey: "housing_type",
    textEn: "What is your current dwelling or housing condition?",
    textHi: "आपकी वर्तमान आवास स्थिति क्या है?",
    whyNeededEn: "PMAY-G grants are prioritized for families living in kutcha dwellings or without a house.",
    whyNeededHi: "पीएमएवाई-जी का लाभ कच्चे मकानों में रहने वाले या बेघर परिवारों को प्राथमिकता से मिलता है।",
    type: "select",
    options: [
      { value: "kutcha", labelEn: "Kutcha House (Mud / Thatch / Tin roof)", labelHi: "कच्चा मकान (मिट्टी / घास-फूस / टीन की छत)" },
      { value: "pucca", labelEn: "Pucca House (Concrete / Brick)", labelHi: "पक्का मकान (कंक्रीट / ईंट का)" },
      { value: "homeless", labelEn: "Houseless / Temporary shelter", labelHi: "बेघर / अस्थायी आश्रय" },
    ],
    affectsSchemes: ["PMAY-G"],
    sensitivityLevel: "low",
  },
  {
    id: "q_owns_pucca_house",
    factKey: "owns_pucca_house",
    textEn: "Does any member of your family already own a pucca house in India?",
    textHi: "क्या आपके परिवार के किसी भी सदस्य के पास भारत में पहले से कोई पक्का मकान है?",
    whyNeededEn: "Under PMAY-G rules, applicants who already own a pucca house are not eligible.",
    whyNeededHi: "पीएमएवाई-जी नियमों के तहत जिनके पास पहले से पक्का मकान है, वे पात्र नहीं हैं।",
    type: "boolean",
    affectsSchemes: ["PMAY-G"],
    sensitivityLevel: "low",
  },
  {
    id: "q_has_ration_card",
    factKey: "has_ration_card",
    textEn: "Do you have an active Ration Card (BPL, Antyodaya, or Priority Household)?",
    textHi: "क्या आपके पास सक्रिय राशन कार्ड (बीपीएल, अंत्योदय या प्राथमिकता राशन कार्ड) है?",
    whyNeededEn: "Ration card details provide verified eligibility proof for Ayushman Bharat (AB-PMJAY).",
    whyNeededHi: "राशन कार्ड से आयुष्मान भारत (AB-PMJAY) के लिए पात्रता तुरंत प्रमाणित हो जाती है।",
    type: "boolean",
    affectsSchemes: ["AB-PMJAY"],
    sensitivityLevel: "low",
  },
];

export class AdaptiveQuestionnaireEngine {
  public static getNextQuestions(
    profile: CitizenProfile,
    activeRules: SchemeRuleVersion[],
    maxQuestions: number = 3
  ): QuestionDefinition[] {
    // 1. Identify which fact keys are still unknown across conditions
    const unresolvedFactKeys = new Set<string>();

    for (const rule of activeRules) {
      for (const cond of rule.conditions) {
        const fact = profile.facts[cond.factKey];
        if (!fact || fact.value === undefined || fact.value === null || fact.value === "" || fact.value === "unknown") {
          unresolvedFactKeys.add(cond.factKey);
        }
      }
    }

    // 2. Filter questions that resolve the unresolved facts
    const candidates = questionDefinitions.filter((q) => unresolvedFactKeys.has(q.factKey));

    // 3. Sort by impact: how many schemes does this question affect, and sensitivity (low first)
    candidates.sort((a, b) => {
      // Sensitivity score: low = 3, medium = 2, high = 1
      const sensScore = (lvl: string) => (lvl === "low" ? 3 : lvl === "medium" ? 2 : 1);
      const impactA = a.affectsSchemes.length * 10 + sensScore(a.sensitivityLevel);
      const impactB = b.affectsSchemes.length * 10 + sensScore(b.sensitivityLevel);
      return impactB - impactA;
    });

    return candidates.slice(0, maxQuestions);
  }
}
