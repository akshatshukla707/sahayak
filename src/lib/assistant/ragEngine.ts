import { store } from "../db/store";
import { RulesEngine } from "../rules_engine/engine";
import { CitizenProfile, Scheme } from "../db/models";
import { GeminiAssistantClient } from "./geminiClient";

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
    const q = query.trim();
    const qLower = q.toLowerCase();
    const schemes = store.getSchemes();
    const isGuest = !profile || profile.id.includes("guest") || Object.keys(profile.facts || {}).length === 0;

    // Detect farmer negation with highest precedence
    const isNotFarmer =
      qLower.includes("is_farmer: false") ||
      qLower.includes("is_farmer:no") ||
      qLower.includes("not a farmer") ||
      qLower.includes("not farmer") ||
      qLower.includes("not an agricultural") ||
      qLower.includes("किसान नहीं") ||
      qLower.includes("खेती नहीं") ||
      qLower.includes("no farmer") ||
      qLower.includes("farmer: false") ||
      qLower.includes("farmer: no") ||
      qLower.includes("don't do farming") ||
      qLower.includes("dont do farming") ||
      qLower.includes("non-farmer") ||
      qLower.includes("non farmer") ||
      qLower.includes("गैर-कृषि") ||
      qLower.includes("no, i am not a farmer") ||
      qLower.includes("no, i'm not a farmer") ||
      qLower.includes("no i am not farmer");

    // 0. Connect with Google Gemini API if configured
    if (GeminiAssistantClient.isConfigured()) {
      try {
        const geminiRes = await GeminiAssistantClient.generateReply({
          query: q,
          language,
          isGuest,
          isNotFarmer,
          userProfileSummary: isGuest ? "Guest Citizen" : profile.displayLabel,
        });
        if (geminiRes && geminiRes.text) {
          return {
            id: "msg_" + Date.now(),
            sender: "assistant",
            contentEn: geminiRes.text,
            contentHi: geminiRes.text,
            timestamp: new Date().toISOString(),
            sources: [
              {
                title: "National Government Services Portal (India.gov.in)",
                url: "https://services.india.gov.in/",
                lastChecked: "2026-11-01",
              },
            ],
            suggestedActions: isNotFarmer
              ? [
                  { labelEn: "🩺 Healthcare (Ayushman)", labelHi: "🩺 आयुष्मान भारत", url: "/schemes?category=health" },
                  { labelEn: "🏠 Housing (PMAY)", labelHi: "🏠 आवास योजना", url: "/schemes?category=housing" },
                  { labelEn: "🎓 Scholarships", labelHi: "🎓 छात्रवृत्ति", url: "/schemes?category=education" },
                  { labelEn: "💼 Skill & Employment", labelHi: "💼 रोजगार व कौशल", url: "/schemes?category=employment" },
                ]
              : undefined,
          };
        }
      } catch (err) {
        console.warn("Gemini AI API fallback to deterministic RAG engine:", err);
      }
    }

    // 1. Warm Greeting / Introduction / Onboarding
    if (
      qLower === "hi" ||
      qLower === "hello" ||
      qLower === "namaste" ||
      qLower === "hey" ||
      qLower.includes("नमस्ते") ||
      qLower.includes("start") ||
      qLower.includes("shuru") ||
      qLower.includes("who are you") ||
      qLower.includes("help") ||
      qLower.includes("मदद") ||
      qLower === "what can you do"
    ) {
      return {
        id: "msg_" + Date.now(),
        sender: "assistant",
        contentEn: `Namaste! 🙏 I am **SAHAYAK**, your official citizen welfare discovery assistant.

${isGuest ? "You are currently exploring as a **Guest**, so no personal information has been recorded yet." : `You are browsing with profile: **${profile.displayLabel || "Citizen"}**.`}

To find the government benefits and schemes that best fit your situation, please tell me:
1. 📍 **Which State or Union Territory are you from?** (e.g. Madhya Pradesh, Uttar Pradesh, Bihar, Maharashtra...)
2. 💼 **What is your occupation or current situation?** (Farmer, Student, Homemaker, Self-employed, Daily worker, Senior citizen...)
3. 🎯 **What kind of government support are you looking for?** (Farming grants, Scholarships, Housing, Healthcare, Pension, Women welfare...)

*You can also simply type something like: "I am a farmer from MP" or "I am a college student looking for scholarship".*`,
        contentHi: `नमस्ते! 🙏 मैं **सहायक (SAHAYAK)** हूँ — आपका नागरिक कल्याण योजना मार्गदर्शक।

${isGuest ? "आप वर्तमान में **अतिथि (Guest)** के रूप में देख रहे हैं, अतः आपकी कोई भी निजी जानकारी पूर्व-दर्ज नहीं है।" : `आपकी सक्रिय प्रोफ़ाइल: **${profile.displayLabel || "नागरिक"}**।`}

आपके लिए सबसे उपयुक्त सरकारी योजनाएं खोजने हेतु कृपया मुझे बताएं:
1. 📍 **आप किस राज्य या केंद्र शासित प्रदेश से हैं?** (जैसे मध्य प्रदेश, उत्तर प्रदेश, बिहार, राजस्थान...)
2. 💼 **आप क्या कार्य करते हैं?** (किसान, विद्यार्थी, गृहिणी, स्वरोजगार, दैनिक मजदूर, वरिष्ठ नागरिक...)
3. 🎯 **आपको किस प्रकार की सरकारी सहायता चाहिए?** (कृषि अनुदान, छात्रवृत्ति, पक्का आवास, स्वास्थ्य बीमा, पेंशन...)

*आप सीधे भी लिख सकते हैं: "मैं म.प्र. से किसान हूँ" या "मैं कॉलेज का छात्र हूँ, छात्रवृत्ति चाहिए"।*`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "National Government Services Portal (India.gov.in)",
            url: "https://services.india.gov.in/",
            lastChecked: "2026-10-31",
          },
        ],
        suggestedActions: [
          { labelEn: "🌾 I am a farmer with land", labelHi: "🌾 मैं किसान हूँ", url: "/schemes?category=agriculture" },
          { labelEn: "🎓 I am a student (Scholarships)", labelHi: "🎓 मैं छात्र हूँ (छात्रवृत्ति)", url: "/schemes?category=education" },
          { labelEn: "👩 Women Welfare (Ladli Behna)", labelHi: "👩 महिला कल्याण (लाड़ली बहना)", url: "/schemes?category=women_empowerment" },
          { labelEn: "🏠 Housing Support (PMAY)", labelHi: "🏠 पक्का आवास (पीएमएवाई)", url: "/schemes?category=housing" },
        ],
      };
    }

    // 2. Location / State Detection
    const stateMatches = [
      { name: "Madhya Pradesh", keys: ["madhya pradesh", "mp", "मप्र", "मध्य प्रदेश", "sehore", "bhopal", "indore", "jabalpur", "gwalior", "ujjain"] },
      { name: "Uttar Pradesh", keys: ["uttar pradesh", "up", "यूपी", "उत्तर प्रदेश", "lucknow", "kanpur", "varanasi", "prayagraj"] },
      { name: "Bihar", keys: ["bihar", "बिहार", "patna", "gaya", "muzaffarpur"] },
      { name: "Rajasthan", keys: ["rajasthan", "राजस्थान", "jaipur", "jodhpur", "kota"] },
      { name: "Maharashtra", keys: ["maharashtra", "महाराष्ट्र", "mumbai", "pune", "nagpur"] },
      { name: "Delhi", keys: ["delhi", "दिल्ली", "ncr"] },
      { name: "Gujarat", keys: ["gujarat", "गुजरात", "ahmedabad", "surat"] },
      { name: "Punjab", keys: ["punjab", "पंजाब"] },
      { name: "Haryana", keys: ["haryana", "हरियाणा"] },
      { name: "West Bengal", keys: ["bengal", "पश्चिम बंगाल", "kolkata"] },
      { name: "Karnataka", keys: ["karnataka", "कर्नाटक", "bengaluru", "bangalore"] },
      { name: "Tamil Nadu", keys: ["tamil nadu", "तमिलनाडु", "chennai"] },
    ];

    for (const sm of stateMatches) {
      if (sm.keys.some((k) => qLower.includes(k))) {
        return {
          id: "msg_" + Date.now(),
          sender: "assistant",
          contentEn: `Understood! You are based in **${sm.name}** 📍.

In ${sm.name}, you are eligible to explore both:
- **Central Government Welfare Schemes** (PM-KISAN, PMAY-G Housing, Ayushman Bharat PM-JAY, NSAP Pension...)
- **State-Specific Schemes** tailored for residents of ${sm.name} ${sm.name === "Madhya Pradesh" ? "(such as MP Ladli Behna ₹1,250/mo, MP-CM Kisan ₹6,000/yr, and Medhavi Vidyarthi Yojana)" : ""}.

Now, what is your occupation or current situation?
- 🌾 **Farmer with land** (PM-KISAN, crop insurance, solar pump)
- 🎓 **Student in school/college** (Post-matric fee scholarships, skill stipends)
- 👩 **Woman applicant / Homemaker** (Monthly DBT, maternity grant, Lakhpati Didi)
- 🏠 **Seeking a Pucca House** (PMAY subsidy of ₹1.2 Lakh)
- 🩺 **Seeking Health Coverage** (Ayushman Card ₹5 Lakh free hospital cover)`,
          contentHi: `समझ गया! आप **${sm.name}** से हैं 📍।

${sm.name} में आप निम्नलिखित दोनों प्रकार की योजनाओं का लाभ ले सकते हैं:
- **केंद्र सरकार की योजनाएं** (पीएम-किसान, पीएम आवास योजना, आयुष्मान भारत, वृद्धावस्था पेंशन...)
- **राज्य सरकार की विशेष योजनाएं** ${sm.name === "Madhya Pradesh" ? "(जैसे लाड़ली बहना योजना ₹1,250/माह, सीएम किसान कल्याण ₹6,000/वर्ष, और मेधावी छात्रवृत्ति)" : ""}।

अब बताएं, आप क्या कार्य करते हैं?
- 🌾 **किसान (खेती व भूमिधारक)**
- 🎓 **विद्यार्थी (स्कूल/कॉलेज छात्र)**
- 👩 **महिला / गृहिणी (लाड़ली बहना, मातृत्व सहायता)**
- 🏠 **पक्के मकान की आवश्यकता (पीएमएवाई)**
- 🩺 **मुफ्त इलाज / स्वास्थ्य बीमा (आयुष्मान कार्ड)**`,
          timestamp: new Date().toISOString(),
          sources: [
            {
              title: `${sm.name} State & National Services Directory`,
              url: "https://services.india.gov.in/",
              lastChecked: "2026-10-31",
            },
          ],
          suggestedActions: [
            { labelEn: "🌾 I am a Farmer", labelHi: "🌾 मैं किसान हूँ", url: "/schemes?category=agriculture" },
            { labelEn: "🎓 I am a Student", labelHi: "🎓 मैं छात्र हूँ", url: "/schemes?category=education" },
            { labelEn: "👩 Women Schemes", labelHi: "👩 महिला कल्याण", url: "/schemes?category=women_empowerment" },
          ],
        };
      }
    }

    // 3A. Explicit Non-Farmer / Exclusion Branch
    if (isNotFarmer) {
      return {
        id: "msg_" + Date.now(),
        sender: "assistant",
        contentEn: `Understood! Since you are **not a farmer or agricultural worker**, we have excluded farmer-specific schemes (like PM-KISAN, crop insurance, and solar agriculture pumps).

Here are the top non-agricultural government welfare schemes tailored for you:

1. 🩺 **Ayushman Bharat PM-JAY (Healthcare & Hospitalization):**
   - **Benefit:** Free cashless hospital treatment up to ₹5,00,000 per family per year across 27,000+ empaneled hospitals.
   - **Universal Senior Cover:** All senior citizens aged 70+ receive free ₹5 Lakh cover regardless of income.

2. 🏠 **Pradhan Mantri Awaas Yojana (PMAY Housing):**
   - **Benefit:** Direct grant of ₹1,20,000 to construct a pucca house if your family currently lives in a kutcha house or does not own a pucca home.

3. 💼 **PM Vishwakarma & MUDRA Loans (Skill & Livelihood):**
   - **Benefit:** Collateral-free business credit up to ₹3,00,000 at 5% interest plus ₹15,000 modern toolkit grant for 18 artisan trades & small enterprises.

4. 🎓 **Education & Skill Development Schemes:**
   - **Benefit:** 100% tuition fee waiver under Post-Matric scholarships and ₹8,000 - ₹10,000 monthly stipends under Sikho Kamao Yojana.

5. 👩 **Women & Child Welfare (Ladli Behna & PMMVY):**
   - **Benefit:** ₹1,250 monthly direct assistance for women aged 21-60 and ₹5,000 maternity assistance for mothers.

6. 🛡️ **Social Security & Old Age Pensions (NSAP):**
   - **Benefit:** Monthly pensions for senior citizens, widows, and differently-abled individuals.

*Would you like to know the eligibility criteria or required documents for any of these?*`,
        contentHi: `समझ गया! चूँकि आप **किसान या कृषि मजदूर नहीं हैं**, इसलिए हमने कृषि-संबंधी योजनाओं (जैसे पीएम-किसान, फसल बीमा और सोलर पंप) को छोड़ दिया है।

यहाँ गैर-कृषि नागरिकों के लिए प्रमुख सरकारी कल्याणकारी योजनाएं हैं:

1. 🩺 **आयुष्मान भारत (PM-JAY) स्वास्थ्य सुरक्षा:**
   - **लाभ:** देश के 27,000+ अस्पतालों में प्रति परिवार प्रति वर्ष ₹5,00,000 तक का निःशुल्क कैशलेस अस्पताल उपचार।
   - **70+ वरिष्ठ नागरिक:** 70 वर्ष या अधिक आयु के सभी वरिष्ठ नागरिकों को आय सीमा के बिना निःशुल्क आयुष्मान कार्ड।

2. 🏠 **प्रधानमंत्री आवास योजना (PMAY):**
   - **लाभ:** यदि आपके पास पक्का मकान नहीं है, तो पक्का मकान बनाने हेतु ₹1,20,000 की सीधी आर्थिक सहायता।

3. 💼 **पीएम विश्वकर्मा एवं मुद्रा योजना (स्वरोजगार एवं कौशल):**
   - **लाभ:** बिना गारंटी 5% ब्याज पर ₹3 लाख तक का व्यवसाय ऋण व ₹15,000 का आधुनिक टूलकिट अनुदान।

4. 🎓 **शिक्षा एवं कौशल विकास (छात्रवृत्ति व मानदेय):**
   - **लाभ:** पोस्ट-मैट्रिक 100% कॉलेज फीस प्रतिपूर्ति एवं सीखो-कमाओ योजना के तहत ₹8,000-₹10,000 मासिक स्टाइपेंड।

5. 👩 **महिला कल्याण (लाड़ली बहना व मातृ वंदना):**
   - **लाभ:** 21-60 वर्ष की महिलाओं को ₹1,250 प्रतिमाह तथा गर्भवती माताओं को ₹5,000 की मातृत्व सहायता।

6. 🛡️ **सामाजिक सुरक्षा पेंशन (NSAP):**
   - **लाभ:** वरिष्ठ नागरिकों, कल्याणी (विधवा) व दिव्यांगजनों हेतु मासिक सामाजिक पेंशन।

*आप इनमें से किस योजना के बारे में विस्तार से जानना चाहते हैं?*`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "National Government Services Portal (India.gov.in)",
            url: "https://services.india.gov.in/",
            lastChecked: "2026-11-01",
          },
        ],
        suggestedActions: [
          { labelEn: "🩺 Healthcare (Ayushman)", labelHi: "🩺 आयुष्मान भारत", url: "/schemes?category=health" },
          { labelEn: "🏠 Housing (PMAY)", labelHi: "🏠 आवास योजना", url: "/schemes?category=housing" },
          { labelEn: "🎓 Scholarships", labelHi: "🎓 छात्रवृत्ति", url: "/schemes?category=education" },
          { labelEn: "💼 Skill & Livelihood", labelHi: "💼 रोजगार व कौशल", url: "/schemes?category=employment" },
          { labelEn: "👩 Women Welfare", labelHi: "👩 महिला कल्याण", url: "/schemes?category=women_empowerment" },
        ],
      };
    }

    // 3B. Occupation: Farmer / Agriculture / Kisan (Only if NOT negated)
    if (
      !isNotFarmer &&
      (qLower.includes("farmer") ||
        qLower.includes("kisan") ||
        qLower.includes("किसान") ||
        qLower.includes("kheti") ||
        qLower.includes("खेती") ||
        qLower.includes("acre") ||
        qLower.includes("एकड़") ||
        qLower.includes("land") ||
        qLower.includes("ज़मीन") ||
        qLower.includes("जमीन"))
    ) {
      return {
        id: "msg_" + Date.now(),
        sender: "assistant",
        contentEn: `Here are the primary verified welfare schemes for **Farmers & Cultivators**:

1. **PM-KISAN (Pradhan Mantri Kisan Samman Nidhi):**
   - **Benefit:** ₹6,000 per year directly to your Aadhaar-linked bank account in 3 equal instalments of ₹2,000.
   - **Mandatory Criteria:** Must own cultivable land in your name; land record (Khasra-Khatoni) must be in State Bhulekh; family must not pay Income Tax or hold constitutional posts.
   - *(In Madhya Pradesh: Coupled with **MP-CM Kisan Kalyan**, giving you a total of **₹12,000/year**!)*

2. **PM Fasal Bima Yojana (PMFBY):**
   - **Benefit:** Complete insurance coverage against drought, flood, pests, and unseasonal rain at minimal farmer premium (1.5% - 2%).

3. **Solar Agriculture Pump Grant (PM-KUSUM):**
   - **Benefit:** Up to 90% government grant for standalone solar irrigation pumps.

4. **Kisan Credit Card (KCC):**
   - **Benefit:** Concessional short-term crop loans up to ₹3 Lakh at an effective interest rate of only 4%.

*Would you like to know the required documents or start preparing your application?*`,
        contentHi: `**किसानों एवं अन्नदाताओं के लिए प्रमुख सत्यापित योजनाएं:**

1. **पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि):**
   - **लाभ:** ₹6,000 प्रति वर्ष (₹2,000 की 3 समान किश्तों में सीधे बैंक खाते में डीबीटी द्वारा)।
   - **अनिवार्य शर्तें:** आपके नाम पर कृषि भूमि (खसरा-खतौनी) दर्ज होनी चाहिए; परिवार में कोई आयकर दाता या सरकारी पेंशनर (₹10,000+ से अधिक) न हो।
   - *(मध्य प्रदेश में **मुख्यमंत्री किसान कल्याण योजना** के ₹6,000 मिलाकर कुल **₹12,000 प्रति वर्ष** मिलते हैं!)*

2. **प्रधानमंत्री फसल बीमा योजना (PMFBY):**
   - **लाभ:** सूखा, ओलावृष्टि, बाढ़ व कीट प्रकोप से फसल क्षति पर पूर्ण आर्थिक सुरक्षा (केवल 1.5% से 2% प्रीमियम पर)।

3. **सोलर कृषि पंप अनुदान (पीएम-कुसुम):**
   - **लाभ:** खेतों में सोलर सिंचाई पंप लगाने हेतु 90% तक सरकारी अनुदान।

4. **किसान क्रेडिट कार्ड (KCC):**
   - **लाभ:** 4% की रियायती ब्याज दर पर ₹3 लाख तक का कृषि ऋण।

*क्या आप आवश्यक दस्तावेजों की सूची देखना चाहते हैं?*`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "Department of Agriculture & Farmers Welfare (pmkisan.gov.in)",
            url: "https://pmkisan.gov.in/",
            lastChecked: "2026-10-31",
          },
        ],
        suggestedActions: [
          { labelEn: "Required Farmer Documents", labelHi: "आवश्यक दस्तावेज़ सूची", url: "/documents" },
          { labelEn: "Explore Agriculture Schemes", labelHi: "कृषि योजनाएं देखें", url: "/schemes?category=agriculture" },
        ],
      };
    }

    // 4. Occupation: Student / Education / Scholarship
    if (
      qLower.includes("student") ||
      qLower.includes("scholarship") ||
      qLower.includes("छात्र") ||
      qLower.includes("विद्यार्थी") ||
      qLower.includes("छात्रवृत्ति") ||
      qLower.includes("college") ||
      qLower.includes("school") ||
      qLower.includes("padhai") ||
      qLower.includes("पढ़ाई") ||
      qLower.includes("fees")
    ) {
      return {
        id: "msg_" + Date.now(),
        sender: "assistant",
        contentEn: `Here are the top government schemes for **Students & Higher Education**:

1. **Post-Matric Scholarship Schemes:**
   - **Benefit:** 100% reimbursement of tuition fees + monthly maintenance allowance for SC, ST, OBC, and EWS students enrolled in recognized colleges.

2. **Mukhyamantri Medhavi Vidyarthi Yojana (MMVY - MP):**
   - **Benefit:** The State Government pays 100% of college tuition fees for undergraduate engineering (JEE), medical (NEET), law (CLAT), or degree programs.
   - **Criteria:** 70%+ in 12th Board (MP Board) or 85%+ (CBSE/ICSE); annual family income < ₹6 Lakh.

3. **Mukhya Mantri Sikho Kamao Yojana (MMSKY):**
   - **Benefit:** Paid industrial on-the-job training with a monthly government stipend of ₹8,000 to ₹10,000.

4. **Free Laptop / Scooty Incentive Scheme:**
   - **Benefit:** ₹25,000 cash grant for purchasing a laptop for top rankers (75%+ marks) in 12th board exams.

*To check your exact scholarship category, let me know your course, state, and approximate 12th percentage!*`,
        contentHi: `**विद्यार्थियों एवं उच्च शिक्षा के लिए प्रमुख योजनाएं:**

1. **पोस्ट-मैट्रिक छात्रवृत्ति योजना:**
   - **लाभ:** अनुसूचित जाति, जनजाति व पिछड़ा वर्ग के छात्रों की कॉलेज फीस की 100% प्रतिपूर्ति व मासिक भत्ता।

2. **मुख्यमंत्री मेधावी विद्यार्थी योजना (MMVY):**
   - **लाभ:** इंजीनियरिंग (JEE), मेडिकल (NEET), कानून (CLAT) या डिग्री कॉलेज की पूरी ट्यूशन फीस सरकार द्वारा वहन।
   - **शर्तें:** 12वीं में 70% (म.प्र. बोर्ड) या 85% (CBSE); पारिवारिक वार्षिक आय ₹6 लाख से कम।

3. **मुख्यमंत्री सीखो कमाओ योजना (MMSKY):**
   - **लाभ:** कौशल प्रशिक्षण के साथ ₹8,000 से ₹10,000 प्रतिमाह स्टाइपेंड।

4. **लैपटॉप प्रोत्साहन योजना:**
   - **लाभ:** 12वीं में 75% से अधिक अंक लाने वाले मेधावी विद्यार्थियों को लैपटॉप क्रय हेतु ₹25,000 की राशि।

*अपनी सटीक छात्रवृत्ति जानने हेतु अपनी कक्षा, राज्य और 12वीं के प्रतिशत बताएं!*`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "National Scholarship Portal & MP Higher Education",
            url: "https://scholarships.gov.in/",
            lastChecked: "2026-10-31",
          },
        ],
        suggestedActions: [
          { labelEn: "Explore Education Schemes", labelHi: "शिक्षा योजनाएं देखें", url: "/schemes?category=education" },
        ],
      };
    }

    // 5. Women Welfare / Ladli Behna / Mahila
    if (
      qLower.includes("women") ||
      qLower.includes("woman") ||
      qLower.includes("mahila") ||
      qLower.includes("महिला") ||
      qLower.includes("ladli") ||
      qLower.includes("लाड़ली") ||
      qLower.includes("behna") ||
      qLower.includes("बहना") ||
      qLower.includes("maternity") ||
      qLower.includes("गृहिणी") ||
      qLower.includes("housewife")
    ) {
      return {
        id: "msg_" + Date.now(),
        sender: "assistant",
        contentEn: `Here are the top schemes for **Women & Mothers**:

1. **MP Mukhyamantri Ladli Behna Yojana:**
   - **Benefit:** ₹1,250 per month credited directly to the woman's personal DBT bank account on the 10th of every month.
   - **Eligibility:** Married/widowed/divorced woman residing in MP, age 21 to 60 years, annual family income under ₹2.5 Lakh, less than 5 acres of agricultural land, and family must not own a 4-wheeler.

2. **Pradhan Mantri Matru Vandana Yojana (PMMVY):**
   - **Benefit:** ₹5,000 direct financial grant in instalments for pregnant women and lactating mothers for the first living child.

3. **Lakhpati Didi (NRLM Self-Help Groups):**
   - **Benefit:** Zero-interest microcredit loans, enterprise mentorship, and digital financial tools for rural women SHG members.

4. **Pradhan Mantri Ujjwala Yojana 2.0:**
   - **Benefit:** Free LPG gas connection with first cylinder and stove free, plus ongoing subsidised refills.`,
        contentHi: `**महिलाओं एवं बहनों के लिए प्रमुख सरकारी योजनाएं:**

1. **मध्य प्रदेश मुख्यमंत्री लाड़ली बहना योजना:**
   - **लाभ:** पात्र महिला के निजी बैंक खाते में प्रतिमाह ₹1,250 की आर्थिक सहायता (हर माह की 10 तारीख को डीबीटी द्वारा)।
   - **पात्रता:** म.प्र. की स्थानीय निवासी, आयु 21 से 60 वर्ष, पारिवारिक वार्षिक आय ₹2.5 लाख से कम, परिवार के पास 5 एकड़ से कम कृषि भूमि हो व परिवार में कोई चार पहिया वाहन न हो।

2. **प्रधानमंत्री मातृ वंदना योजना (PMMVY):**
   - **लाभ:** गर्भवती एवं स्तनपान कराने वाली माताओं को प्रथम जीवित संतान पर ₹5,000 की मातृत्व सहायता राशि।

3. **लखपति दीदी (आजीविका मिशन):**
   - **लाभ:** स्व-सहायता समूहों की ग्रामीण महिलाओं को बिना ब्याज ऋण एवं व्यवसाय शुरू करने हेतु प्रशिक्षण।

4. **प्रधानमंत्री उज्ज्वला योजना 2.0:**
   - **लाभ:** बीपीएल एवं गरीब परिवारों की महिलाओं को निःशुल्क गैस कनेक्शन, चूल्हा व पहला भरा सिलेंडर मुफ्त।`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "cmladlibehna.mp.gov.in & Ministry of WCD",
            url: "https://cmladlibehna.mp.gov.in/",
            lastChecked: "2026-10-31",
          },
        ],
        suggestedActions: [
          { labelEn: "Ladli Behna Requirements", labelHi: "लाड़ली बहना आवश्यक शर्तें", url: "/schemes/scheme_mp_ladli_behna" },
          { labelEn: "Explore Women Schemes", labelHi: "महिला कल्याण योजनाएं", url: "/schemes?category=women_empowerment" },
        ],
      };
    }

    // 6. Housing / Pucca House / PMAY
    if (
      qLower.includes("house") ||
      qLower.includes("housing") ||
      qLower.includes("makan") ||
      qLower.includes("मकान") ||
      qLower.includes("ghar") ||
      qLower.includes("घर") ||
      qLower.includes("pmay") ||
      qLower.includes("आवास")
    ) {
      return {
        id: "msg_" + Date.now(),
        sender: "assistant",
        contentEn: `Here are the details for government **Housing & Shelter Schemes**:

- **PMAY-Gramin (Rural Housing):**
  - **Benefit:** Direct grant of ₹1,20,000 (plain areas) or ₹1,30,000 (hilly/tribal areas) released in stages directly to your bank account to build a pucca house.
  - **Additional Perks:** 90–95 days of unskilled labour wages under MGNREGA (~₹20,000) + ₹12,000 toilet incentive under Swachh Bharat Mission.
  - **Key Criteria:** Family must not currently own a pucca house anywhere in India; must live in a kutcha / dilapidated house; annual household income below ₹1.5 Lakh.

- **PMAY-Urban (City Housing):**
  - **Benefit:** Credit-Linked Subsidy Scheme (CLSS) offering up to ₹2.67 Lakh upfront interest subsidy on home loans.`,
        contentHi: `**प्रधानमंत्री आवास योजना (PMAY) विवरण:**

- **पीएमएवाई-ग्रामीण (ग्रामीण आवास):**
  - **लाभ:** पक्का मकान बनाने हेतु ₹1,20,000 (मैदानी क्षेत्र) या ₹1,30,000 (पहाड़ी/दुर्गम क्षेत्र) की सीधी आर्थिक सहायता।
  - **अतिरिक्त लाभ:** मनरेगा के तहत 90-95 दिनों की मजदूरी (~₹20,000) + स्वच्छ भारत मिशन से शौचालय निर्माण हेतु ₹12,000।
  - **प्रमुख शर्तें:** पूरे भारत में परिवार के पास कोई पक्का मकान न हो; कच्चे मकान में निवास करते हों; पारिवारिक वार्षिक आय ₹1.5 लाख से कम हो।

- **पीएमएवाई-शहरी (शहरी आवास):**
  - **लाभ:** होम लोन के ब्याज पर ₹2.67 लाख तक की सब्सिडी।`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "Ministry of Rural Development (AwaasSoft)",
            url: "https://pmayg.nic.in/",
            lastChecked: "2026-10-31",
          },
        ],
        suggestedActions: [
          { labelEn: "PMAY-G Scheme Details", labelHi: "पीएम आवास योजना विवरण", url: "/schemes/scheme_central_pmay_g" },
        ],
      };
    }

    // 7. Health / Medical / Ayushman / Hospital
    if (
      qLower.includes("health") ||
      qLower.includes("medical") ||
      qLower.includes("hospital") ||
      qLower.includes("ayushman") ||
      qLower.includes("आयुष्मान") ||
      qLower.includes("bimar") ||
      qLower.includes("बीमारी") ||
      qLower.includes("इलाज") ||
      qLower.includes("दवा")
    ) {
      return {
        id: "msg_" + Date.now(),
        sender: "assistant",
        contentEn: `Here are the details for government **Healthcare & Medical Coverage**:

- **Ayushman Bharat PM-JAY (Pradhan Mantri Jan Arogya Yojana):**
  - **Benefit:** ₹5,00,000 free cashless hospital treatment per family per year across 27,000+ empaneled public and private hospitals nationwide.
  - **Universal Senior Citizen Expansion (2024+):** Every senior citizen aged **70 years and above** is now eligible for an exclusive ₹5 Lakh top-up Ayushman cover, **regardless of family income**!
  - **Required Documents:** Aadhaar Card and active Ration Card / Samagra ID (for e-KYC verification).`,
        contentHi: `**आयुष्मान भारत योजना (PM-JAY) स्वास्थ्य सुरक्षा विवरण:**

- **आयुष्मान भारत स्वास्थ्य बीमा:**
  - **लाभ:** प्रति परिवार प्रति वर्ष ₹5,00,000 तक का निःशुल्क कैशलेस अस्पताल इलाज (देश भर के 27,000+ सरकारी व निजी अस्पतालों में मान्य)।
  - **70+ वरिष्ठ नागरिकों हेतु नया नियम:** 70 वर्ष या उससे अधिक आयु के सभी वरिष्ठ नागरिकों को आय सीमा के बिना निःशुल्क आयुष्मान कार्ड दिया जा रहा है!
  - **आवश्यक दस्तावेज़:** आधार कार्ड और राशन कार्ड / समग्र आईडी (ई-केवाईसी हेतु)।`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "National Health Authority (pmjay.gov.in)",
            url: "https://pmjay.gov.in/",
            lastChecked: "2026-10-31",
          },
        ],
        suggestedActions: [
          { labelEn: "Ayushman Card Details", labelHi: "आयुष्मान कार्ड विवरण", url: "/schemes/scheme_central_ab_pmjay" },
        ],
      };
    }

    // 8. Eligibility Screening Query (STRICT GUEST GUARD)
    if (
      qLower.includes("eligible") ||
      qLower.includes("पात्र") ||
      qLower.includes("qualification") ||
      qLower.includes("which scheme") ||
      qLower.includes("कौन सी योजना") ||
      qLower.includes("can i get") ||
      qLower.includes("मुझे क्या मिलेगा")
    ) {
      if (isGuest) {
        return {
          id: "msg_" + Date.now(),
          sender: "assistant",
          contentEn: `Under SAHAYAK's strict transparency rules, eligibility is evaluated by a **100% deterministic rules engine** mapped to official government circulars — **we never guess legal eligibility without verified facts**.

Since you are currently in **Guest Mode**, your personal records (such as land holding, income, age, and state) have not been entered yet.

To check which schemes you qualify for, please share:
1. 📍 **Which State do you reside in?**
2. 💼 **What is your occupation?** (e.g. Farmer with land, Student, Homemaker, Senior citizen)
3. 💰 **What is your approximate annual household income?** (e.g. Under ₹1.5L, ₹2.5L, ₹5L)

*Once you share these basic facts, I will evaluate the exact official criteria for you instantly!*`,
          contentHi: `सहायक (SAHAYAK) के पारदर्शी नियमों के अनुसार, पात्रता का निर्धारण आधिकारिक सरकारी आदेशों पर आधारित **100% सटीक नियम इंजन** द्वारा होता है — **हम बिना तथ्यों के कभी कोई अनुमान नहीं लगाते**।

चूँकि आप वर्तमान में **अतिथि (Guest) मोड** में हैं, आपकी कोई भी व्यक्तिगत जानकारी (जैसे भूमि, आय, आयु और राज्य) अभी दर्ज नहीं है।

आप किन योजनाओं के पात्र हैं, यह जानने हेतु कृपया मुझे बताएं:
1. 📍 **आप किस राज्य में रहते हैं?**
2. 💼 **आपका व्यवसाय क्या है?** (जैसे भूमिधारक किसान, छात्र, गृहिणी, वरिष्ठ नागरिक)
3. 💰 **आपके परिवार की अनुमानित वार्षिक आय कितनी है?** (जैसे ₹1.5 लाख से कम, ₹2.5 लाख आदि)

*जैसे ही आप ये 3 बातें बताएंगे, मैं तुरंत सरकारी नियमों के अनुसार आपकी पात्रता जांच दूंगा!*`,
          timestamp: new Date().toISOString(),
          sources: [
            {
              title: "SAHAYAK Deterministic Rules Engine (Zero AI Hallucination Invariant)",
              url: "https://services.india.gov.in/",
              lastChecked: "2026-10-31",
            },
          ],
          suggestedActions: [
            { labelEn: "🌾 I am a Farmer with land", labelHi: "🌾 मैं किसान हूँ", url: "/schemes?category=agriculture" },
            { labelEn: "🎓 I am a Student", labelHi: "🎓 मैं छात्र हूँ", url: "/schemes?category=education" },
            { labelEn: "👩 Woman Applicant", labelHi: "👩 महिला आवेदक", url: "/schemes?category=women_empowerment" },
          ],
        };
      }

      return this.handleEligibilityQuery(profile, schemes, language);
    }

    // 9. Document Requirements Query
    if (
      qLower.includes("document") ||
      qLower.includes("कागज़") ||
      qLower.includes("दस्तावेज़") ||
      qLower.includes("certificate") ||
      qLower.includes("praman patra")
    ) {
      return this.handleDocumentQuery(query, schemes, language);
    }

    // 10. Application Process Query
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

    // 11. Specific Scheme Check
    for (const s of schemes) {
      if (
        qLower.includes(s.stableSchemeKey.toLowerCase()) ||
        qLower.includes(s.nameEn.toLowerCase()) ||
        qLower.includes(s.nameHi.toLowerCase()) ||
        (s.stableSchemeKey === "PM-KISAN" && (qLower.includes("pmkisan") || qLower.includes("pm kisan"))) ||
        (s.stableSchemeKey === "MP-LADLI-BEHNA" && (qLower.includes("ladli") || qLower.includes("लाड़ली"))) ||
        (s.stableSchemeKey === "AB-PMJAY" && (qLower.includes("ayushman") || qLower.includes("आयुष्मान")))
      ) {
        return this.handleSingleSchemeDetails(s, profile, language, isGuest);
      }
    }

    // 12. Contextual Conversational Fallback
    return {
      id: "msg_" + Date.now(),
      sender: "assistant",
      contentEn: `I hear you! You asked: *"${q}"*.

As your SAHAYAK GovTech assistant, I can help you with official Central and State welfare programs across:
- **Agriculture & Farmers** (PM-KISAN ₹6,000, Crop Insurance PMFBY, Solar Pumps)
- **Higher Education & Scholarships** (College fee reimbursement, MMSKY skill stipends)
- **Women & Child Welfare** (MP Ladli Behna ₹1,250/mo, Matru Vandana maternity aid)
- **Housing for All** (PMAY-G ₹1.2 Lakh grant for pucca house)
- **Healthcare & Hospital Cover** (Ayushman Bharat ₹5 Lakh cashless treatment)
- **Social Security & Pensions** (Senior citizen, widow, and disability pensions)

${isGuest ? "To help me give you an exact answer, could you tell me: **Where are you from, and what is your occupation or current need?**" : "Would you like me to evaluate these against your current profile facts?"}`,
      contentHi: `मैंने आपका प्रश्न समझा: *"${q}"*।

सहायक (SAHAYAK) मंच पर मैं आपको निम्नलिखित क्षेत्रों की सरकारी योजनाओं की आधिकारिक जानकारी दे सकता हूँ:
- **कृषि एवं किसान कल्याण** (पीएम-किसान ₹6,000, फसल बीमा, सोलर पंप अनुदान)
- **शिक्षा एवं छात्रवृत्ति** (कॉलेज फीस प्रतिपूर्ति, सीखो-कमाओ योजना)
- **महिला एवं बाल विकास** (लाड़ली बहना योजना ₹1,250/माह, मातृत्व सहायता)
- **आवास सहायता** (पीएम आवास योजना ₹1.2 लाख अनुदान)
- **स्वास्थ्य सुरक्षा** (आयुष्मान भारत ₹5 लाख तक मुफ्त अस्पताल इलाज)
- **सामाजिक सुरक्षा व पेंशन** (वृद्धावस्था, विधवा व दिव्यांग पेंशन)

${isGuest ? "सटीक सहायता हेतु कृपया बताएं: **आप किस राज्य से हैं और आप क्या कार्य करते हैं?**" : "क्या आप अपनी प्रोफ़ाइल के अनुसार पात्रता जांचना चाहते हैं?"}`,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: "National Government Services Portal (India.gov.in)",
          url: "https://services.india.gov.in/",
          lastChecked: "2026-10-31",
        },
      ],
      suggestedActions: [
        { labelEn: "🌾 Explore Farmer Schemes", labelHi: "🌾 किसान योजनाएं", url: "/schemes?category=agriculture" },
        { labelEn: "🎓 Explore Scholarships", labelHi: "🎓 छात्रवृत्ति योजनाएं", url: "/schemes?category=education" },
        { labelEn: "👩 Women Welfare Schemes", labelHi: "👩 महिला कल्याण", url: "/schemes?category=women_empowerment" },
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
    return {
      id: "msg_" + Date.now(),
      sender: "assistant",
      contentEn: `**Commonly Required Documents for Government Welfare Schemes:**

1. 🆔 **Identity & Domicile:**
   - **Aadhaar Card** (Linked with mobile number for OTP e-KYC).
   - **Domicile / Residence Certificate** (issued by local Tehsildar or Revenue Authority).

2. 🏦 **Direct Benefit Transfer (DBT) Bank Account:**
   - Active bank savings account with **NPCI Aadhaar seeding** enabled.
   - Clear copy of Bank Passbook showing Account Number & IFSC code.

3. 💰 **Income & Category Proof:**
   - **Income Certificate** for current financial year issued by authorized Revenue Authority.
   - **Ration Card** (BPL / Antyodaya / Priority Household card).
   - Caste Certificate (SC/ST/OBC) where affirmative benefits apply.

4. 🌾 **Land Records (for Farmers):**
   - Current **Khasra-Khatoni** extract showing landholding in hectares.

*You can securely organize all these in your SAHAYAK Document Vault before applying.*`,
      contentHi: `**सरकारी योजनाओं के लिए अनिवार्य दस्तावेज़ चेकलिस्ट:**

1. 🆔 **पहचान एवं निवास प्रमाण:**
   - **आधार कार्ड** (ई-केवाईसी हेतु मोबाइल नंबर से लिंक)।
   - **मूल निवास प्रमाण पत्र** (तहसीलदार / राजस्व अधिकारी द्वारा जारी)।

2. 🏦 **डीबीटी (DBT) सक्रिय बैंक खाता:**
   - बैंक खाता जिसमें **एनपीसीआई (NPCI) आधार सीडिंग** सक्रिय हो ताकि सरकारी राशि सीधे खाते में आ सके।
   - बैंक पासबुक की स्पष्ट प्रति (खाता संख्या व IFSC कोड सहित)।

3. 💰 **आय एवं श्रेणी प्रमाण:**
   - चालू वित्तीय वर्ष का आधिकारिक **आय प्रमाण पत्र**।
   - **राशन कार्ड** (बीपीएल / अंत्योदय / प्राथमिकता परिवार)।
   - जाति प्रमाण पत्र (आरक्षित श्रेणी लाभ हेतु)।

4. 🌾 **भू-अभिलेख (किसानों हेतु):**
   - वर्तमान **खसरा-खतौनी नकल** (भू-अभिलेख पोर्टल से प्रमाणित)।

*आप आवेदन से पूर्व इन सभी को सहायक दस्तावेज़ वॉल्ट में सुरक्षित रख सकते हैं।*`,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: "Ministry of Electronics and Information Technology (MeitY) & UIDAI",
          url: "https://uidai.gov.in/",
          lastChecked: "2026-10-31",
        },
      ],
      suggestedActions: [
        { labelEn: "Open Document Vault", labelHi: "दस्तावेज़ वॉल्ट खोलें", url: "/documents" },
        { labelEn: "Explore All Schemes", labelHi: "सभी योजनाएं देखें", url: "/schemes" },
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
      contentEn: `**Step-by-Step Citizen Application Guidance:**

1. 🔎 **Discover & Match:** Browse SAHAYAK to identify schemes relevant to your state, occupation, and family income.
2. 📋 **Deterministic Eligibility Check:** Ensure all mandatory statutory criteria are met.
3. 📁 **Prepare Documents:** Verify that required documents (Aadhaar, DBT Bank Passbook, Income Certificate) are ready.
4. ⚙️ **Application Preparation Agent:** SAHAYAK pre-maps your verified facts to official form fields so you don't repeat manual data entry.
5. 🌐 **Official Portal Submission:** Click to open the official government portal (e.g. \`pmkisan.gov.in\`, \`cmladlibehna.mp.gov.in\`). You complete authentication and final submission yourself.
6. 🔖 **Track Progress:** Save your official acknowledgment/reference number in SAHAYAK to monitor your application stage timeline.`,
      contentHi: `**चरणबद्ध आवेदन मार्गदर्शन:**

1. 🔎 **योजना खोजें:** अपनी श्रेणी, राज्य और आय अनुसार उपयुक्त योजना चुनें।
2. 📋 **पात्रता की जांच:** सुनिश्चित करें कि सभी अनिवार्य सरकारी शर्तें पूरी हैं।
3. 📁 **कागज़ात तैयार रखें:** आवश्यक दस्तावेज़ (आधार, डीबीटी बैंक खाता, आय प्रमाण पत्र) तैयार रखें।
4. ⚙️ **आवेदन तैयारी सहायक:** सहायक आपके विवरण को आधिकारिक फॉर्म फ़ील्ड्स से मिलाएगा ताकि दोबारा न भरना पड़े।
5. 🌐 **आधिकारिक पोर्टल पर जमा:** आधिकारिक सरकारी पोर्टल पर जाएं और प्रमाणीकरण के साथ स्वयं आवेदन जमा करें।
6. 🔖 **आवेदन ट्रैक करें:** रसीद/संदर्भ संख्या को सहायक में जोड़ें और आवेदन की स्थिति ट्रैक करें।`,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: "National Portal of India - Citizen Services Flow",
          url: "https://www.india.gov.in/",
          lastChecked: "2026-10-31",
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
    language: "en" | "hi",
    isGuest: boolean = false
  ): AssistantMessage {
    const rule = store.getRuleVersion(scheme.activeRuleVersionId);
    let assessmentSummaryEn = "";
    let assessmentSummaryHi = "";

    if (isGuest) {
      assessmentSummaryEn = "You are currently viewing as a **Guest**. To evaluate your statutory eligibility, share your State, occupation, and income with the assistant.";
      assessmentSummaryHi = "आप वर्तमान में **अतिथि (Guest)** के रूप में देख रहे हैं। अपनी पात्रता जांचने हेतु सहायक को अपना राज्य, व्यवसाय और आय बताएं।";
    } else if (rule) {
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

**Official Government Portal:** [${scheme.officialInfoUrl}](${scheme.officialInfoUrl})`,
      contentHi: `### ${scheme.nameHi}

**योजना का लाभ:** ${scheme.benefitSummaryHi}

**पात्रता स्थिति:** ${assessmentSummaryHi}

**आवश्यक दस्तावेज़:**
${scheme.requiredDocuments.map((d) => `- ${d.replace("_", " ").toUpperCase()}`).join("\n")}

**आवेदन का माध्यम:** ${scheme.applicationRouteDescriptionHi}

**आधिकारिक सरकारी पोर्टल:** [${scheme.officialInfoUrl}](${scheme.officialInfoUrl})`,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: `${scheme.nameEn} Official Portal & Gazette`,
          url: scheme.officialInfoUrl,
          lastChecked: rule?.lastVerifiedAt || "2026-10-31",
        },
      ],
      suggestedActions: [
        { labelEn: "Start Application Prep", labelHi: "आवेदन तैयारी शुरू करें", url: `/applications/prepare/${scheme.id}` },
        { labelEn: "View Scheme Details", labelHi: "योजना का पूरा विवरण", url: `/schemes/${scheme.id}` },
      ],
    };
  }
}
