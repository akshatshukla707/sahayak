"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { HeroAssistant } from "@/components/assistant/HeroAssistant";
import { MockDigiLockerModal } from "@/components/documents/MockDigiLockerModal";
import {
  WarliBorder,
  GondTreeAccent,
  MadhubaniRibbon,
  HeritageTag,
} from "@/components/cultural/IndianArtMotifs";
import {
  Sparkles,
  Compass,
  ShieldCheck,
  CheckCircle2,
  Users,
  ArrowRight,
  BotMessageSquare,
  Wheat,
  HeartPulse,
  Home,
  GraduationCap,
  Briefcase,
  UserCheck,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  FileText,
  BadgeCheck,
  Zap,
  FolderLock,
  ExternalLink,
  BookOpen,
  Award,
  TreePine,
  Palette,
  Sun,
  Building,
} from "lucide-react";

export default function LandingPage() {
  const { t, language } = useI18n();
  const { loginAsGuest } = useAuth();
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [schemeCounts, setSchemeCounts] = useState<Record<string, number>>({});
  const [showDigiLocker, setShowDigiLocker] = useState(false);

  useEffect(() => {
    fetch("/api/schemes")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => {
        const counts: Record<string, number> = {};
        for (const scheme of data.schemes || []) {
          counts[scheme.category] = (counts[scheme.category] || 0) + 1;
        }
        setSchemeCounts(counts);
      })
      .catch(() => setSchemeCounts({}));
  }, []);

  const handleGuestLaunch = () => {
    loginAsGuest();
    router.push("/assistant?guest=true");
  };

  const categories = [
    {
      id: "agriculture",
      icon: Wheat,
      nameEn: "Agriculture & Farmers",
      nameHi: "कृषि एवं किसान कल्याण",
      descEn: "Income support, crop insurance & solar irrigation",
      descHi: "सम्मान निधि, फसल बीमा एवं सौर सिंचाई सहायता",
      color: "from-emerald-500/10 to-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
      image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "women_empowerment",
      icon: Users,
      nameEn: "Women & Child",
      nameHi: "महिला एवं बाल विकास",
      descEn: "Financial dignity, maternal care & self-help groups",
      descHi: "मासिक आर्थिक सहायता, मातृत्व वंदना एवं स्व-सहायता",
      color: "from-pink-500/10 to-pink-500/20 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800",
      image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "education",
      icon: GraduationCap,
      nameEn: "Education & Scholarships",
      nameHi: "शिक्षा एवं छात्रवृत्ति",
      descEn: "Tuition fee waivers, laptops & merit grants",
      descHi: "मेधावी छात्रवृत्ति, लैपटॉप पुरस्कार व उच्च शिक्षा",
      color: "from-sky-500/10 to-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800",
      image: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "health",
      icon: HeartPulse,
      nameEn: "Healthcare & Insurance",
      nameHi: "स्वास्थ्य एवं चिकित्सा",
      descEn: "₹5 Lakh cashless hospital treatment & generic medicine",
      descHi: "₹5 लाख वार्षिक कैशलेस उपचार एवं जन औषधि",
      color: "from-rose-500/10 to-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800",
      image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "housing",
      icon: Home,
      nameEn: "Housing & Shelter",
      nameHi: "आवास एवं भू-अधिकार",
      descEn: "Pucca house construction grants & home ownership",
      descHi: "पक्के मकान निर्माण अनुदान एवं आवासीय पट्टा",
      color: "from-amber-500/10 to-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800",
      image: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "employment",
      icon: Briefcase,
      nameEn: "Employment & Skill",
      nameHi: "रोजगार एवं स्वरोजगार",
      descEn: "Artisan toolkits, micro-credit & apprenticeship stipends",
      descHi: "कारीगर टूलकिट, मुद्रा ऋण एवं सीखो-कमाओ मानदेय",
      color: "from-teal-500/10 to-teal-500/20 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800",
      image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "social_welfare",
      icon: ShieldCheck,
      nameEn: "Social Security & Pension",
      nameHi: "सामाजिक सुरक्षा व पेंशन",
      descEn: "Elderly, widow and disability monthly pensions",
      descHi: "वृद्धावस्था, कल्याणी एवं दिव्यांग मासिक पेंशन",
      color: "from-indigo-500/10 to-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
      image: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "food_and_nutrition",
      icon: Sparkles,
      nameEn: "Food & Nutrition",
      nameHi: "खाद्य एवं पोषण सहायता",
      descEn: "Free monthly food grains & subsidized nutrition",
      descHi: "निःशुल्क राशन, अंत्योदय अन्न एवं पोषण आहार",
      color: "from-orange-500/10 to-orange-500/20 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80",
    },
  ];

  // NASA-Inspired Curated Featured Scheme Stories
  const featuredSchemes = [
    {
      id: "scheme_central_pm_kisan",
      nameEn: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
      nameHi: "प्रधानमंत्री किसान सम्मान निधि (पीएम-किसान)",
      deptEn: "Ministry of Agriculture & Farmers Welfare",
      deptHi: "कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार",
      image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
      category: "agriculture",
      benefitEn: "₹6,000 annually via 3 direct bank installments for farmer families owning land.",
      benefitHi: "कृषक परिवारों को ₹2,000 की 3 किस्तों में प्रति वर्ष ₹6,000 की प्रत्यक्ष डीबीटी सहायता।",
      officialUrl: "https://pmkisan.gov.in",
    },
    {
      id: "scheme_mp_ladli_behna",
      nameEn: "MP Mukhyamantri Ladli Behna Yojana",
      nameHi: "मुख्यमंत्री लाड़ली बहना योजना (मध्य प्रदेश)",
      deptEn: "Women & Child Development Dept, Govt of MP",
      deptHi: "महिला एवं बाल विकास विभाग, मध्य प्रदेश शासन",
      image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80",
      category: "women_empowerment",
      benefitEn: "₹1,250 monthly direct financial assistance to non-taxpaying women aged 21-60.",
      benefitHi: "21 से 60 वर्ष की गैर-आयकरदाता महिलाओं को ₹1,250 प्रतिमाह प्रत्यक्ष बैंक अंतरण।",
      officialUrl: "https://cmladlibehna.mp.gov.in",
    },
    {
      id: "scheme_central_pm_vishwakarma",
      nameEn: "PM Vishwakarma Artisan Empowerment Scheme",
      nameHi: "पीएम विश्वकर्मा योजना (कारीगर एवं शिल्पकार कल्याण)",
      deptEn: "Ministry of Micro, Small & Medium Enterprises",
      deptHi: "सूक्ष्म, लघु एवं मध्यम उद्यम मंत्रालय, भारत सरकार",
      image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
      category: "employment",
      benefitEn: "Collateral-free credit up to ₹3,00,000 at 5% interest plus ₹15,000 modern toolkit grant.",
      benefitHi: "18 पारंपरिक व्यवसायों हेतु 5% ब्याज पर ₹3 लाख तक का ऋण व ₹15,000 का आधुनिक टूलकिट अनुदान।",
      officialUrl: "https://pmvishwakarma.gov.in",
    },
    {
      id: "scheme_central_pm_jay",
      nameEn: "Ayushman Bharat PM-JAY Healthcare Cover",
      nameHi: "आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना",
      deptEn: "National Health Authority",
      deptHi: "राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA)",
      image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80",
      category: "health",
      benefitEn: "Cashless secondary & tertiary hospital treatment up to ₹5,00,000 per family per year.",
      benefitHi: "देश के 27,000+ संबद्ध अस्पतालों में प्रति परिवार ₹5,00,000 वार्षिक निःशुल्क कैशलेस उपचार।",
      officialUrl: "https://beneficiary.nha.gov.in",
    },
  ];

  const personas = [
    {
      name: "Ram Sevak Patel",
      nameHi: "राम सेवक पटेल",
      roleEn: "Small Farmer (2.5 Acres) • Sehore, MP",
      roleHi: "लघु कृषक (2.5 एकड़) • सीहोर, मध्य प्रदेश",
      matched: ["PM-KISAN", "MP-CM Kisan (₹12,000/yr)", "Solar Pump (90% Grant)", "Crop Loan Waiver"],
      profileId: "prof_demo_citizen",
      badgeColor: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    },
    {
      name: "Sunita Patel",
      nameHi: "सुनीता पटेल",
      roleEn: "Rural Homemaker • Sehore, MP",
      roleHi: "ग्रामीण गृहिणी • सीहोर, मध्य प्रदेश",
      matched: ["MP Ladli Behna (₹1,250/mo)", "PMAY-G Housing (₹1.2L)", "Ayushman Bharat PM-JAY", "Deendayal Rasoi"],
      profileId: "prof_sunita_patel",
      badgeColor: "bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300 border-pink-200 dark:border-pink-800",
    },
    {
      name: "Priya Sharma",
      nameHi: "प्रिया शर्मा",
      roleEn: "College Student (78% in 12th) • Bhopal, MP",
      roleHi: "कॉलेज छात्रा (12वीं में 78%) • भोपाल, मध्य प्रदेश",
      matched: ["MP Medhavi Chhatravritti (100% Fees)", "Gaon Ki Beti (₹5,000/yr)", "Sikho Kamao (₹10,000/mo)", "Laptop Award"],
      profileId: "prof_demo_citizen",
      badgeColor: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800",
    },
  ];

  const faqs = [
    {
      qEn: "Is SAHAYAK an official government application or an independent portal?",
      qHi: "क्या सहायक (SAHAYAK) आधिकारिक सरकारी पोर्टल है?",
      aEn: "SAHAYAK is an independent citizen assistant designed to decode government rules into understandable language. We provide direct deep-links to official portals (pmkisan.gov.in, cmladlibehna.mp.gov.in, etc.) where your final authenticated submission occurs.",
      aHi: "सहायक एक स्वतंत्र नागरिक सहायता मंच है जो सरकारी नियमों को सरल हिंदी व अंग्रेजी में समझाता है। हम आपको आधिकारिक सरकारी पोर्टलों के सीधे लिंक प्रदान करते हैं जहाँ आपका अंतिम सत्यापन व आवेदन जमा होता है।",
    },
    {
      qEn: "Does an AI decide whether I am eligible for welfare benefits?",
      qHi: "क्या कोई AI निर्णय लेता है कि मुझे योजना का लाभ मिलेगा या नहीं?",
      aEn: "No. Eligibility is strictly evaluated using a 100% deterministic rules engine derived directly from verified government gazettes and operational guidelines. The AI is used only for natural conversation, voice support, and explaining the criteria in simple words.",
      aHi: "बिल्कुल नहीं। पात्रता का निर्धारण शत-प्रतिशत नियमों पर आधारित इंजन द्वारा होता है जो आधिकारिक गजट और मार्गदर्शिकाओं से सत्यापित है। AI का उपयोग केवल सरल भाषा में बातचीत और समझाने हेतु होता है।",
    },
    {
      qEn: "Do I have to enter my passwords, Aadhaar OTPs, or bank PINs?",
      qHi: "क्या मुझे अपने पासवर्ड, आधार ओटीपी या बैंक पिन दर्ज करने होंगे?",
      aEn: "Never. SAHAYAK has a strict zero-credential retention invariant. We never ask for, transmit, or store passwords, OTPs, biometric data, or banking credentials.",
      aHi: "कभी नहीं। सहायक कभी भी आपके पासवर्ड, ओटीपी, बायोमेट्रिक डेटा या बैंक पिन नहीं मांगता और न ही उन्हें सहेजता है।",
    },
    {
      qEn: "Can I use SAHAYAK as a Guest without creating an account?",
      qHi: "क्या मैं बिना खाता बनाए अतिथि (Guest) के रूप में इसका उपयोग कर सकता हूँ?",
      aEn: "Yes. You can browse public schemes, read their general requirements, and ask general questions without creating an account. Sign in when you want personalized eligibility guidance.",
      aHi: "हाँ। बिना खाता बनाए सार्वजनिक योजनाएं देखें, उनकी सामान्य शर्तें पढ़ें और सामान्य सवाल पूछें। व्यक्तिगत पात्रता मार्गदर्शन के लिए साइन इन करें।",
    },
    {
      qEn: "How are both Central and Madhya Pradesh schemes covered?",
      qHi: "केंद्र और मध्य प्रदेश दोनों की योजनाएं कैसे शामिल हैं?",
      aEn: "The catalogue brings Central and Madhya Pradesh schemes together. Each scheme links to its available source and can be opened for details and application guidance.",
      aHi: "सूची में केंद्र और मध्य प्रदेश की योजनाएं उपलब्ध हैं। हर योजना के विवरण में उपलब्ध स्रोत, जानकारी और आवेदन मार्गदर्शन देखें।",
    },
  ];

  return (
    <div className="space-y-24 py-2 sm:py-6 relative">
      {/* =========================================================================
          CHAPTER 1: CINEMATIC HERO SECTION (10.2)
          NASA-inspired full-width visual photography + warm Indian sunrise + high contrast
      ========================================================================= */}
      <section className="relative rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-2xl bg-slate-900 text-white">
        {/* Cinematic Backdrop Image with High-Contrast Editorial Gradient Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45 mix-blend-luminosity scale-105 transition-transform duration-1000 ease-out"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=2000&q=80')",
          }}
          aria-hidden="true"
        />
        {/* Multi-layered Sovereign Vignette & Atmospheric Fog */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-[#0B0F19]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F19]/90 via-[#0B0F19]/60 to-[#0B0F19]/90" />

        {/* Traditional Warli Delicate Top Ribbon */}
        <div className="relative z-10 pt-4">
          <WarliBorder className="text-amber-400/40" />
        </div>

        {/* Hero Content Container */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-14 text-center space-y-6">
          {/* Authentic Sovereign Badge */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-bold backdrop-blur-md shadow-sm">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>
              {language === "hi"
                ? "जन-कल्याणकारी योजना खोज एवं आधिकारिक आवेदन सहायक"
                : "Multilingual GovTech Welfare Discovery & Application Assistant"}
            </span>
          </div>

          {/* High-Contrast Editorial Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
            {language === "hi" ? (
              <>
                वे सरकारी योजनाएं खोजें, <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-amber-300 via-teal-300 to-sky-300 bg-clip-text text-transparent">
                  जिनके आप वास्तविक हकदार हैं।
                </span>
              </>
            ) : (
              <>
                Find the Government Benefits <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-amber-300 via-teal-300 to-sky-300 bg-clip-text text-transparent">
                  You Truly Deserve.
                </span>
              </>
            )}
          </h1>

          <p className="text-sm sm:text-base text-slate-200/90 max-w-3xl mx-auto leading-relaxed font-normal">
            {language === "hi"
              ? "सत्यापित केंद्र एवं मध्य प्रदेश सरकार की योजनाएं खोजें, बिना किसी बिचौलिए के सरल भाषा में शर्तें समझें, आवश्यक दस्तावेजों की पुष्टि करें और सीधे आधिकारिक पोर्टल पर आवेदन करें।"
              : "Discover verified Central & State welfare programmes, decode eligibility in plain language without middlemen, organize citizen documents, and prepare applications with transparent AI guidance."}
          </p>

          {/* Primary Conversational Assistant Entrypoint */}
          <div className="pt-2 max-w-3xl mx-auto">
            <HeroAssistant />
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
            <Link
              href="/schemes"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-sky-500 via-teal-500 to-sky-600 hover:from-sky-400 hover:to-teal-400 text-slate-950 shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center space-x-2 group"
            >
              <Compass className="w-4 h-4 group-hover:rotate-45 transition-transform" />
              <span>{language === "hi" ? "योजनाएं खोजें" : "Explore Schemes"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/assistant"
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm transition-all flex items-center justify-center space-x-2"
            >
              <BotMessageSquare className="w-4 h-4 text-teal-300" />
              <span>{language === "hi" ? "पूर्ण स्क्रीन AI चैट" : "Full Screen AI Chat"}</span>
            </Link>

            <button
              onClick={() => setShowDigiLocker(true)}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 border border-teal-400/30 backdrop-blur-sm transition-all flex items-center justify-center space-x-2"
            >
              <FolderLock className="w-4 h-4 text-teal-300" />
              <span>{language === "hi" ? "मॉक डिजीलॉकर" : "Mock DigiLocker"}</span>
            </button>

            <button
              onClick={handleGuestLaunch}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/30 backdrop-blur-sm transition-all flex items-center justify-center space-x-2"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              <span>{language === "hi" ? "अतिथि सत्र →" : "Continue as Guest →"}</span>
            </button>
          </div>

          {/* NASA-style Key Metric Badges */}
          <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto text-left">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-xl sm:text-2xl font-extrabold text-sky-400">
                {Object.values(schemeCounts).reduce((sum, count) => sum + count, 0) || "112+"}
              </span>
              <p className="text-[11px] text-slate-300 font-semibold mt-0.5">
                {language === "hi" ? "सत्यापित योजनाएं" : "Verified Schemes"}
              </p>
              <span className="text-[10px] text-slate-400">Central & MP State</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-xl sm:text-2xl font-extrabold text-teal-400">100%</span>
              <p className="text-[11px] text-slate-300 font-semibold mt-0.5">
                {language === "hi" ? "सटीक नियम इंजन" : "Deterministic Engine"}
              </p>
              <span className="text-[10px] text-slate-400">Zero AI Legal Hallucination</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-xl sm:text-2xl font-extrabold text-amber-400">HI &amp; EN</span>
              <p className="text-[11px] text-slate-300 font-semibold mt-0.5">
                {language === "hi" ? "द्विभाषी व आवाज" : "Bilingual & Voice"}
              </p>
              <span className="text-[10px] text-slate-400">Full Audio Support</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-xl sm:text-2xl font-extrabold text-emerald-400">DigiLocker</span>
              <p className="text-[11px] text-slate-300 font-semibold mt-0.5">
                {language === "hi" ? "दस्तावेज़ तिजोरी" : "Mock DigiLocker"}
              </p>
              <span className="text-[10px] text-slate-400">Zero-credential privacy</span>
            </div>
          </div>
        </div>

        {/* Bottom Warli Border */}
        <div className="relative z-10 pb-2">
          <WarliBorder className="text-amber-400/30" />
        </div>
      </section>

      {/* =========================================================================
          CHAPTER 2: SECTION A — EMPOWERING RURAL INDIA (10.3)
          NASA-style asymmetric editorial layout with genuine photography
      ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-2 max-w-2xl">
            <HeritageTag
              labelEn="Rural Empowerment"
              labelHi="ग्रामीण सशक्तीकरण"
              tradition="Gram Swaraj & Agriculture"
            />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {language === "hi"
                ? "अवसर भारत के प्रत्येक कोने तक पहुँचने चाहिए।"
                : "Opportunities Should Reach Every Corner of India."}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {language === "hi"
                ? "गाँवों से लेकर शहरों तक, सहायक नागरिकों को ऐसे सरकारी लाभ और अवसर खोजने में सहायता करता है जो उनके जीवन में वास्तविक बदलाव ला सकें।"
                : "From villages to cities, SAHAYAK helps people discover opportunities and government benefits that make a meaningful difference to their livelihoods."}
            </p>
          </div>
          <Link
            href="/schemes?category=agriculture"
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center space-x-1 shrink-0"
          >
            <span>{language === "hi" ? "कृषि योजनाएं देखें" : "View Agricultural Schemes"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Editorial Composition Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Main Hero Photograph (7 cols) */}
          <div className="lg:col-span-7 relative rounded-3xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 group h-[340px] sm:h-[400px]">
            <img
              src="https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&q=80"
              alt="Indian farmer harvesting crops in fertile rural agricultural field"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white space-y-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/80 text-white backdrop-blur-xs">
                Annadata Samman • अन्नदाता सम्मान
              </span>
              <h3 className="text-lg sm:text-xl font-bold leading-snug">
                {language === "hi"
                  ? "₹12,000 वार्षिक प्रत्यक्ष किसान सहायता (पीएम-किसान + सीएम किसान)"
                  : "₹12,000 Annual Direct Support (PM-KISAN + MP CM Kisan)"}
              </h3>
              <p className="text-xs text-slate-300 line-clamp-2">
                {language === "hi"
                  ? "कृषि योग्य भूमि रखने वाले कृषक परिवारों को वर्ष में तीन समान किश्तों में प्रत्यक्ष बैंक अंतरण।"
                  : "Ensuring income security, soil health cards, crop insurance and solar pump subsidies for small cultivators."}
              </p>
            </div>
          </div>

          {/* Secondary Editorial Story (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-3xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 group h-[220px]">
              <img
                src="https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80"
                alt="Rural Indian women participating in a community self help group gathering"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <span className="text-[10px] font-bold uppercase text-pink-300">Women Empowerment</span>
                <h4 className="text-sm font-bold">MP Mukhyamantri Ladli Behna</h4>
                <p className="text-[11px] text-slate-300">₹1,250/month direct financial autonomy to rural women.</p>
              </div>
            </div>

            {/* Quick Scheme Access Points */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                {language === "hi" ? "प्रमुख ग्रामीण योजनाएं:" : "Key Rural Welfare Pillars:"}
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Link
                  href="/schemes?category=agriculture"
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 transition-colors flex items-center space-x-2"
                >
                  <Wheat className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">PM-KISAN DBT</span>
                </Link>
                <Link
                  href="/schemes?category=housing"
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 transition-colors flex items-center space-x-2"
                >
                  <Home className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">PMAY-Gramin</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CHAPTER 3: SECTION B — SUPPORTING INDIA'S TRIBAL COMMUNITIES (10.3)
          Dignity, agency, authenticity. Dedicated representation.
      ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-amber-950 via-[#181108] to-slate-950 text-white p-6 sm:p-10 border border-amber-900/40 shadow-xl space-y-8">
          {/* Subtle Gond Tree Watermark */}
          <div className="absolute right-0 bottom-0 pointer-events-none opacity-20">
            <GondTreeAccent className="w-72 h-72 text-amber-300" />
          </div>

          <div className="relative z-10 max-w-2xl space-y-2">
            <HeritageTag
              labelEn="Tribal Welfare & Heritage"
              labelHi="जनजातीय कल्याण"
              tradition="Jan Jatiya Gaurav & Van Dhan"
            />
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {language === "hi"
                ? "अपनी जड़ों का सम्मान। हमारे समुदायों का सशक्तीकरण।"
                : "Honouring Our Roots. Empowering Our Communities."}
            </h2>
            <p className="text-xs sm:text-sm text-amber-200/80 leading-relaxed">
              {language === "hi"
                ? "भारत के विविध जनजातीय समुदायों के लिए शिक्षा, वन-धन आजीविका, छात्रवृत्ति और स्वास्थ्य योजनाओं की जानकारी को सरल और सुलभ बनाना।"
                : "Making statutory welfare programmes, tribal scholarships, Forest Rights awareness, and Van Dhan livelihood support easily discoverable across India."}
            </p>
          </div>

          {/* Three Authentic Pillars */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Pillar 1: Tribal Education & EMRS */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3 hover:border-amber-400/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-white">
                {language === "hi" ? "एकलव्य आदर्श आवासीय विद्यालय (EMRS)" : "Eklavya Model Residential Schools"}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === "hi"
                  ? "जनजातीय विद्यार्थियों को निःशुल्क गुणवत्तापूर्ण आवासीय शिक्षा, राष्ट्रीय छात्रवृत्ति और प्रतिस्पर्धी कोचिंग।"
                  : "Free high-quality residential education, pre & post-matric scholarships, and digital classrooms for tribal youth."}
              </p>
              <div className="pt-2 text-[11px] font-mono text-amber-300 flex items-center space-x-1">
                <span>400+ EMRS Active</span>
                <span className="opacity-50">•</span>
                <span>Ministry of Tribal Affairs</span>
              </div>
            </div>

            {/* Pillar 2: Van Dhan & Livelihood */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3 hover:border-amber-400/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center">
                <TreePine className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-white">
                {language === "hi" ? "प्रधानमंत्री वन धन योजना (TRIFED)" : "PM Van Dhan Vikas Kendra"}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === "hi"
                  ? "लघु वनोपज (Minor Forest Produce) का न्यूनतम समर्थन मूल्य (MSP) और मूल्य संवर्धन केंद्र।"
                  : "Guaranteed Minimum Support Price (MSP) for 87 forest products and self-help value addition clusters."}
              </p>
              <div className="pt-2 text-[11px] font-mono text-emerald-300 flex items-center space-x-1">
                <span>87 MFP MSP Items</span>
                <span className="opacity-50">•</span>
                <span>Forest Rights Act</span>
              </div>
            </div>

            {/* Pillar 3: PM-JANMAN Mission */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3 hover:border-amber-400/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-sky-400/20 text-sky-300 flex items-center justify-center">
                <Home className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-white">
                {language === "hi" ? "पीएम-जनमन (विशेष पिछड़ी जनजातियां)" : "PM-JANMAN PVTG Mission"}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === "hi"
                  ? "75 विशेष रूप से संवेदनशील जनजातीय समूहों (PVTG) को पक्के आवास, स्वच्छ जल, सौर ऊर्जा और सड़क कनेक्टिविटी।"
                  : "Pucca houses, clean tap water, healthcare centers, and all-weather roads for 75 PVTG communities."}
              </p>
              <div className="pt-2 text-[11px] font-mono text-sky-300 flex items-center space-x-1">
                <span>75 PVTG Groups</span>
                <span className="opacity-50">•</span>
                <span>Saturation Drive</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CHAPTER 4: SECTION C — SPIRIT OF INDIAN HANDCRAFTS & FOLK HERITAGE (10.3 & 10.4)
          Gond, Warli, Madhubani, Pattachitra motifs & PM Vishwakarma connection
      ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <HeritageTag
            labelEn="Folk Art & Handicrafts"
            labelHi="लोक कला एवं हस्तशिल्प"
            tradition="Gond • Warli • Madhubani • Pattachitra"
          />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {language === "hi"
              ? "शिल्पकारों का हुनर, भारत की आत्मा।"
              : "The Spirit of Indian Handcrafts & Artisans"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {language === "hi"
              ? "गोंड, वारली, मधुबनी और पारंपरिक बुनकरों के लिए पीएम विश्वकर्मा और एमएसएमई योजनाओं के माध्यम से आर्थिक संबल।"
              : "Celebrating our traditional artisans and weavers with credit, toolkits, and market linkage under PM Vishwakarma."}
          </p>
        </div>

        <MadhubaniRibbon className="text-amber-700" />

        {/* Handcrafted Visual Gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: "Gond Art (Madhya Pradesh)",
              titleHi: "गोंड कला (मध्य प्रदेश)",
              descEn: "Intricate sacred nature patterns & community narratives.",
              descHi: "प्रकृति, वृक्ष एवं लोककथाओं का सजीव चित्रण।",
              scheme: "TRIFED Artisan Grant",
              tag: "MP Folk",
            },
            {
              title: "Warli Painting (Maharashtra)",
              titleHi: "वारली चित्रकला (महाराष्ट्र)",
              descEn: "Minimalist geometric harmony of humans and nature.",
              descHi: "मानव और प्रकृति के सामंजस्य का ज्यामितीय रूप।",
              scheme: "PM Vishwakarma Toolkit",
              tag: "Tribal Line Art",
            },
            {
              title: "Madhubani (Mithila, Bihar)",
              titleHi: "मधुबनी कला (बिहार)",
              descEn: "Natural pigment double-line folk storytelling.",
              descHi: "प्राकृतिक रंगों से सजी पारम्परिक लोक कथाएं।",
              scheme: "Handicrafts Marketing",
              tag: "Mithila Heritage",
            },
            {
              title: "Handloom Weavers (Chanderi/Pattachitra)",
              titleHi: "पारंपरिक बुनकर व पटचित्र",
              descEn: "Centuries of silk, cotton, and scroll painting mastery.",
              descHi: "चंदेरी, माहेश्वरी व ओडिशा पटचित्र की अनूठी कला।",
              scheme: "Mudra Weaver Credit",
              tag: "Textile Crafts",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs hover:border-amber-400 dark:hover:border-amber-700 transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  {item.tag}
                </span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {language === "hi" ? item.titleHi : item.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {language === "hi" ? item.descHi : item.descEn}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="font-semibold text-teal-600 dark:text-teal-400">{item.scheme}</span>
                <Link href="/schemes?category=employment" className="text-sky-600 hover:underline text-[11px]">
                  Explore →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          CHAPTER 5: SECTION D — EDUCATION AND NEW OPPORTUNITIES (10.3)
      ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="p-8 sm:p-10 rounded-3xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <HeritageTag labelEn="Youth & Education" labelHi="शिक्षा एवं युवा" tradition="Vidya & Skill India" />
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {language === "hi"
                  ? "आपकी पृष्ठभूमि आपके भविष्य की सीमा नहीं बननी चाहिए।"
                  : "Your Background Should Never Limit Your Future."}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {language === "hi"
                  ? "मेधावी छात्रवृत्ति, निःशुल्क लैपटॉप योजनाएं, सीखो-कमाओ अप्रेंटिसशिप और बालिका शिक्षा प्रोत्साहन से हर छात्र को आगे बढ़ने का समान अवसर।"
                  : "Scholarships, 100% fee waivers, digital laptops, and apprenticeship stipends to empower every young citizen regardless of financial background."}
              </p>
            </div>
            <Link
              href="/schemes?category=education"
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-xs transition-colors shrink-0"
            >
              {language === "hi" ? "सभी शिक्षा योजनाएं देखें" : "Explore Education Schemes"}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
              <Award className="w-5 h-5 text-sky-600" />
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">MP Medhavi Chhatravritti</h4>
              <p className="text-xs text-slate-500">100% college tuition fees paid by Govt for students scoring 70%+.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
              <Users className="w-5 h-5 text-pink-600" />
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Gaon Ki Beti & Pratibha Kiran</h4>
              <p className="text-xs text-slate-500">Annual cash incentives to support higher education of rural girls.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
              <Briefcase className="w-5 h-5 text-teal-600" />
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Mukhyamantri Sikho Kamao</h4>
              <p className="text-xs text-slate-500">Industry apprenticeship with ₹8,000 to ₹10,000 monthly govt stipend.</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CHAPTER 6: FEATURED SCHEMES — NASA-INSPIRED VISUAL STORYTELLING (10.6)
      ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <HeritageTag labelEn="Flagship Programmes" labelHi="प्रमुख योजनाएं" tradition="Verified Statutory Guidelines" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {language === "hi" ? "विशेष सरकारी योजनाएं: दृश्य कथा" : "Featured Schemes: Visual Storytelling"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === "hi"
                ? "प्रामाणिक सरकारी दिशानिर्देशों से सत्यापित प्रमुख कल्याणकारी कार्यक्रम।"
                : "Authoritative government programmes paired with clear criteria and official portal access."}
            </p>
          </div>
          <Link
            href="/schemes"
            className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center space-x-1"
          >
            <span>{language === "hi" ? "सभी 112+ योजनाएं" : "All 112+ Schemes"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Visual Scheme Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredSchemes.map((scheme) => (
            <div
              key={scheme.id}
              className="rounded-3xl overflow-hidden bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={scheme.image}
                    alt={scheme.nameEn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-slate-900/80 text-white backdrop-blur-md border border-white/20">
                      {scheme.category.replace("_", " ")}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <span className="text-[10px] font-semibold text-slate-300 block">
                      {language === "hi" ? scheme.deptHi : scheme.deptEn}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold leading-snug">
                      {language === "hi" ? scheme.nameHi : scheme.nameEn}
                    </h3>
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {language === "hi" ? scheme.benefitHi : scheme.benefitEn}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <a
                  href={scheme.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono text-slate-500 hover:text-sky-600 flex items-center space-x-1"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <Link
                  href={`/schemes/${scheme.id}`}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-xs transition-colors"
                >
                  {language === "hi" ? "योजना विवरण" : "Explore Scheme →"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          CHAPTER 7: CATEGORY DISCOVERY (USA.gov-style Clarity)
      ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-1">
          <HeritageTag labelEn="Service Categories" labelHi="योजना श्रेणियां" tradition="28 States & 8 UTs Registry" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {language === "hi" ? "श्रेणी अनुसार योजनाएं देखें" : "Browse Welfare by Category"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === "hi"
              ? "अपनी आवश्यकता अनुसार श्रेणी चुनें और तुरंत योजनाएं देखें।"
              : "Filter across agriculture, education, healthcare, livelihood, and housing."}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.id}
                href={`/schemes?category=${cat.id}`}
                className={`p-4 rounded-2xl bg-gradient-to-br ${cat.color} border hover:scale-[1.02] transition-all flex flex-col justify-between space-y-3 shadow-xs`}
              >
                <div className="w-9 h-9 rounded-xl bg-white/80 dark:bg-slate-900/80 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                    {language === "hi" ? cat.nameHi : cat.nameEn}
                  </h3>
                  <span className="text-[10px] font-semibold opacity-75">
                    {schemeCounts[cat.id] ?? "—"} {language === "hi" ? "योजनाएं" : "schemes"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          CHAPTER 8: SECTION E — A BETTER FUTURE FOR EVERY CITIZEN (10.3)
      ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 text-white border border-sky-800/40 shadow-xl space-y-6 text-center">
          <div className="max-w-3xl mx-auto space-y-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30">
              One Nation • Diverse Communities • Equal Access
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {language === "hi"
                ? "एक राष्ट्र। विविध समुदाय। अवसरों तक समान पहुँच।"
                : "One Nation. Diverse Communities. Equal Access to Opportunities."}
            </h2>
            <p className="text-xs sm:text-sm text-sky-200/80 leading-relaxed max-w-2xl mx-auto">
              {language === "hi"
                ? "वरिष्ठ नागरिकों, महिलाओं, छात्रों, दिव्यांगजनों और कृषकों तक बिना किसी भेदभाव और बिना किसी जटिलता के उनके अधिकार पहुँचाना हमारा संवैधानिक संकल्प है।"
                : "Empowering every generation and region of India with dignity-first scheme discovery, explainable eligibility rules, and zero-credential privacy."}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/schemes"
              className="px-8 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 shadow-md transition-all"
            >
              {language === "hi" ? "पात्र योजनाएं खोजें →" : "Discover Eligible Schemes →"}
            </Link>
            <Link
              href="/login"
              className="px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all"
            >
              {language === "hi" ? "नागरिक पंजीकरण" : "Create Citizen Profile"}
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CHAPTER 9: INTERACTIVE LIVE PERSONAS (For Hackathon Judges)
      ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-[11px] font-bold">
            <UserCheck className="w-3.5 h-3.5" />
            <span>{language === "hi" ? "लाइव डेमो परिदृश्य" : "Interactive Live Personas"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {language === "hi" ? "1-क्लिक से वास्तविक परिदृश्य देखें" : "Explore Realistic Demonstration Profiles"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === "hi"
              ? "परीक्षक किसी भी प्रोफाइल को चुनकर तुरंत पात्रता व योजना मिलान देख सकते हैं।"
              : "Click any pre-seeded persona to inspect tailored scheme matching and eligibility rules."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {personas.map((p, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {language === "hi" ? p.nameHi : p.name}
                  </h3>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${p.badgeColor}`}>
                    Persona {idx + 1}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  {language === "hi" ? p.roleHi : p.roleEn}
                </p>

                <div className="pt-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    {language === "hi" ? "प्रमुख योजना मिलान:" : "Key Pre-matched Schemes:"}
                  </span>
                  <div className="space-y-1">
                    {p.matched.map((m, mIdx) => (
                      <div key={mIdx} className="flex items-center space-x-1.5 text-xs text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="font-medium">{m}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <Link
                href={`/schemes?profileId=${p.profileId}`}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-sky-50 dark:bg-slate-800 dark:hover:bg-sky-950/60 text-slate-700 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-400 border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-center space-x-1.5"
              >
                <span>{language === "hi" ? "प्रोफ़ाइल से योजनाएं देखें" : "Launch Persona Discovery"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          CHAPTER 10: TRUST, CITIZEN PRIVACY & FAQ
      ========================================================================= */}
      <section className="max-w-4xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {language === "hi" ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently Asked Questions"}
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 text-left font-bold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center justify-between"
                >
                  <span>{language === "hi" ? faq.qHi : faq.qEn}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                </button>
                {isOpen && (
                  <div className="p-4 pt-0 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                    {language === "hi" ? faq.aHi : faq.aEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Floating Quick Action Drawer (DigiLocker & AI Chat) */}
      <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex items-center gap-2.5">
        <button
          onClick={() => setShowDigiLocker(true)}
          className="inline-flex items-center gap-2 rounded-full border border-teal-300 dark:border-teal-700 bg-white dark:bg-[#111827] px-4 py-3 text-xs font-bold text-teal-700 dark:text-teal-300 shadow-xl hover:-translate-y-0.5 transition-transform"
          aria-label={language === "hi" ? "मॉक डिजीलॉकर खोलें" : "Open Mock DigiLocker"}
        >
          <FolderLock className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          <span>Mock DigiLocker</span>
        </button>
        <Link
          href="/assistant"
          aria-label={language === "hi" ? "AI चैट खोलें" : "Open AI chat"}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-sky-600 to-teal-600 text-white shadow-xl shadow-sky-600/30 hover:scale-105 hover:-translate-y-0.5 transition-all"
        >
          <BotMessageSquare className="h-5 w-5" />
        </Link>
      </div>

      {/* Mock DigiLocker Modal */}
      <MockDigiLockerModal open={showDigiLocker} onClose={() => setShowDigiLocker(false)} />
    </div>
  );
}
