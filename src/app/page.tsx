"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { HeroAssistant } from "@/components/assistant/HeroAssistant";
import {
  Sparkles,
  Compass,
  ShieldCheck,
  Languages,
  CheckCircle2,
  Lock,
  Users,
  ArrowRight,
  BotMessageSquare,
  FileCheck2,
  HelpCircle,
  Clock,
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
  Building2,
  ScanLine,
} from "lucide-react";

export default function LandingPage() {
  const { t, language } = useI18n();
  const { loginAsGuest } = useAuth();
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleGuestLaunch = () => {
    loginAsGuest();
    router.push("/assistant?guest=true");
  };

  const categories = [
    { id: "agriculture", icon: Wheat, nameEn: "Agriculture & Farmers", nameHi: "कृषि एवं किसान कल्याण", count: "18+ Schemes", color: "from-emerald-500/10 to-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" },
    { id: "women_empowerment", icon: Users, nameEn: "Women & Child", nameHi: "महिला एवं बाल विकास", count: "14+ Schemes", color: "from-pink-500/10 to-pink-500/20 text-pink-600 dark:text-pink-400 border-pink-200 dark:border-pink-800" },
    { id: "education", icon: GraduationCap, nameEn: "Education & Scholarships", nameHi: "शिक्षा एवं छात्रवृत्ति", count: "16+ Schemes", color: "from-sky-500/10 to-sky-500/20 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-800" },
    { id: "health", icon: HeartPulse, nameEn: "Healthcare & Insurance", nameHi: "स्वास्थ्य एवं चिकित्सा", count: "12+ Schemes", color: "from-rose-500/10 to-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800" },
    { id: "housing", icon: Home, nameEn: "Housing & Shelter", nameHi: "आवास एवं भू-अधिकार", count: "8+ Schemes", color: "from-amber-500/10 to-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
    { id: "employment", icon: Briefcase, nameEn: "Employment & Skill", nameHi: "रोजगार एवं स्वरोजगार", count: "15+ Schemes", color: "from-teal-500/10 to-teal-500/20 text-teal-600 dark:text-teal-400 border-teal-200 dark:border-teal-800" },
    { id: "social_welfare", icon: ShieldCheck, nameEn: "Social Security & Pension", nameHi: "सामाजिक सुरक्षा व पेंशन", count: "14+ Schemes", color: "from-indigo-500/10 to-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800" },
    { id: "food_and_nutrition", icon: Sparkles, nameEn: "Food & Nutrition", nameHi: "खाद्य एवं पोषण सहायता", count: "7+ Schemes", color: "from-orange-500/10 to-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800" },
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
      aEn: "SAHAYAK is an independent, non-profit citizen assistant designed to decode government rules into understandable language. We provide direct deep-links to official portals (pmkisan.gov.in, cmladlibehna.mp.gov.in, etc.) where your final authenticated submission occurs.",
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
      aEn: "Yes! 'Continue as Guest' is a first-class feature. You can explore all 100+ schemes, test eligibility, try the mock DigiLocker sandbox, and ask questions. Your temporary session stays in your browser and is never stored permanently unless you register.",
      aHi: "हाँ! आप 'अतिथि के रूप में जारी रखें' चुनकर सभी 100+ योजनाओं की खोज, पात्रता मूल्यांकन और चैटबॉट का उपयोग बिना किसी पंजीकरण के तुरंत कर सकते हैं।",
    },
    {
      qEn: "How are both Central and Madhya Pradesh schemes covered?",
      qHi: "केंद्र और मध्य प्रदेश दोनों की योजनाएं कैसे शामिल हैं?",
      aEn: "SAHAYAK indexes 50 verified Central Government schemes and 50 authentic Madhya Pradesh state schemes. Our state-aware engine automatically pairs Central and MP state benefits (e.g. ₹6,000 PM-KISAN + ₹6,000 MP-CM Kisan = ₹12,000 annual farmer support).",
      aHi: "सहायक में 50 सत्यापित केंद्र सरकार की योजनाएं और 50 प्रामाणिक मध्य प्रदेश की योजनाएं शामिल हैं। हमारा इंजन केंद्र और राज्य की योजनाओं को संयोजित कर आपको कुल लाभ दिखाता है।",
    },
  ];

  return (
    <div className="space-y-20 py-6 sm:py-12">
      {/* CHAPTER 1: Hero Section */}
      <section className="text-center space-y-6 max-w-4xl mx-auto px-4">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-sky-50 via-teal-50 to-amber-50 dark:from-sky-950/80 dark:via-teal-950/80 dark:to-amber-950/80 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300 text-xs font-bold shadow-xs">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          <span>{language === "hi" ? "जन-कल्याणकारी योजना खोज एवं आवेदन सहायक" : "AI-Powered Citizen Scheme Discovery & Application Assistant"}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          {language === "hi" ? (
            <>
              वे सरकारी योजनाएं खोजें, <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-sky-600 via-teal-600 to-amber-600 dark:from-sky-400 dark:via-teal-400 dark:to-amber-400 bg-clip-text text-transparent">
                जिनके आप वास्तविक हकदार हैं।
              </span>
            </>
          ) : (
            <>
              Find the Government Benefits <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-sky-600 via-teal-600 to-amber-600 dark:from-sky-400 dark:via-teal-400 dark:to-amber-400 bg-clip-text text-transparent">
                You Truly Deserve.
              </span>
            </>
          )}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
          {language === "hi"
            ? "100+ सत्यापित केंद्र व मध्य प्रदेश सरकार की योजनाओं की खोज करें, सरल हिंदी में अपनी पात्रता समझें, आवश्यक दस्तावेजों की सूची बनाएं और आधिकारिक पोर्टल पर आवेदन की सीधी तैयारी करें।"
            : "Discover 100+ verified Central & Madhya Pradesh welfare schemes, decode eligibility in simple language, securely manage documents, and prepare applications with transparent AI guidance."}
        </p>

        {/* Primary Hero Conversational Assistant */}
        <div className="pt-2">
          <HeroAssistant />
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/schemes"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-sky-600 via-teal-600 to-sky-700 hover:from-sky-500 hover:to-teal-500 text-white shadow-lg shadow-sky-600/25 transition-all flex items-center justify-center space-x-2 group"
          >
            <Compass className="w-4 h-4 group-hover:rotate-45 transition-transform" />
            <span>{language === "hi" ? "योजनाएं खोजें (100+)" : "Explore 100+ Schemes"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/assistant"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center space-x-2 shadow-xs"
          >
            <BotMessageSquare className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>{language === "hi" ? "पूर्ण स्क्रीन AI चैट" : "Full Screen AI Chat"}</span>
          </Link>

          <button
            onClick={handleGuestLaunch}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-all flex items-center justify-center space-x-2 shadow-xs"
          >
            <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{language === "hi" ? "अतिथि के रूप में जारी रखें →" : "Continue as Guest →"}</span>
          </button>
        </div>

        {/* Key Metrics Pill Bar */}
        <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-2xl font-extrabold text-sky-600 dark:text-sky-400">100+</span>
            <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{language === "hi" ? "सत्यापित योजनाएं" : "Verified Schemes"}</p>
            <span className="text-[10px] text-slate-400">50 Central + 50 MP State</span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-2xl font-extrabold text-teal-600 dark:text-teal-400">100%</span>
            <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{language === "hi" ? "नियम-आधारित निष्पक्षता" : "Deterministic Engine"}</p>
            <span className="text-[10px] text-slate-400">Zero AI Legal Hallucination</span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-2xl font-extrabold text-amber-500">HI &amp; EN</span>
            <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{language === "hi" ? "द्विभाषी व आवाज सुविधा" : "Bilingual &amp; Voice"}</p>
            <span className="text-[10px] text-slate-400">STT &amp; TTS Audio Support</span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">Sandbox</span>
            <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{language === "hi" ? "डिजीलॉकर डेमो सैंडबॉक्स" : "Mock DigiLocker"}</p>
            <span className="text-[10px] text-slate-400">5 Stable Test Personas</span>
          </div>
        </div>
      </section>

      {/* CHAPTER 2: Dedicated Vision Section — Bridging the Gap */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="p-8 sm:p-10 rounded-3xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-8">
          <div className="text-center space-y-2 max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-sky-500" />
              <span>{language === "hi" ? "हमारा संकल्प व दृष्टिकोण" : "Platform Vision & Philosophy"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {language === "hi"
                ? "नागरिकों और सरकारी लाभों के बीच की दूरी को पाटना"
                : "Bridging the Gap Between Citizens and Government Benefits"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {language === "hi"
                ? "भारत में कल्याणकारी योजनाओं की कमी नहीं है, कमी है उन योजनाओं तक पहुंचने के सरल व पारदर्शी माध्यम की। सहायक का उद्देश्य हर नागरिक को बिना किसी बिचौलिए या भाषाई अवरोध के उसके संवैधानिक अधिकारों से जोड़ना है।"
                : "India does not suffer from a shortage of welfare schemes; the challenge lies in fragmented information, opaque statutory criteria, and digital anxiety. SAHAYAK provides a transparent, dignity-first bridge from discovery to successful application."}
            </p>
          </div>

          {/* Strict 100% Bilingual Parity Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* The Traditional Friction */}
            <div className="p-6 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-4">
              <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>
                  {language === "hi"
                    ? "पारंपरिक नागरिक चुनौतियां (Traditional Friction)"
                    : "The Traditional Citizen Friction"}
                </span>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start space-x-2">
                  <span className="text-rose-500 font-bold">✕</span>
                  <span>
                    {language === "hi"
                      ? "500+ बिखरे हुए सरकारी पोर्टल व जटिल कानूनी गजट अधिसूचनाएं।"
                      : "500+ fragmented government websites and obscure statutory gazette circulars."}
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-rose-500 font-bold">✕</span>
                  <span>
                    {language === "hi"
                      ? "अनिवार्य बनाम वैकल्पिक दस्तावेजों की अस्पष्टता जिससे आवेदन निरस्त होते हैं।"
                      : "Ambiguity around mandatory vs. optional documents leading to frequent form rejections."}
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-rose-500 font-bold">✕</span>
                  <span>
                    {language === "hi"
                      ? "अपात्र होने या जटिल प्रक्रिया के डर से जरूरतमंद नागरिक आवेदन करने से कतराते हैं।"
                      : "Disqualification anxiety and bureaucratic jargon preventing eligible citizens from applying."}
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-rose-500 font-bold">✕</span>
                  <span>
                    {language === "hi"
                      ? "सार्वजनिक साइबर कैफे / कियोस्क पर निजी दस्तावेजों व पहचान पत्र चोरी होने का जोखिम।"
                      : "Risk of personal data, Aadhaar details, and document leakage at public cyber cafes."}
                  </span>
                </li>
              </ul>
            </div>

            {/* The SAHAYAK Digital Bridge */}
            <div className="p-6 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-4">
              <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                <BadgeCheck className="w-5 h-5 shrink-0" />
                <span>
                  {language === "hi"
                    ? "सहायक का पारदर्शी समाधान (SAHAYAK Digital Bridge)"
                    : "The SAHAYAK Digital Bridge"}
                </span>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-500 font-bold">✓</span>
                  <span>
                    {language === "hi"
                      ? "एक ही स्थान पर 100+ सत्यापित केंद्र व मध्य प्रदेश योजनाओं का अधिकृत ज्ञानकोष।"
                      : "Unified, searchable repository of 100+ verified Central and MP State welfare schemes."}
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-500 font-bold">✓</span>
                  <span>
                    {language === "hi"
                      ? "100% सटीक नियम इंजन — कानूनी पात्रता पर शून्य AI मतिभ्रम या अनुमान।"
                      : "100% deterministic rules engine — zero AI legal hallucinations on statutory eligibility."}
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-500 font-bold">✓</span>
                  <span>
                    {language === "hi"
                      ? "व्यक्तिगत दस्तावेज चेकलिस्ट, डिजीलॉकर सैंडबॉक्स व आधिकारिक पोर्टल पर सीधा मार्गदर्शन।"
                      : "Personalized document readiness checklists, DigiLocker sandbox, and official portal links."}
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-500 font-bold">✓</span>
                  <span>
                    {language === "hi"
                      ? "सख्त शून्य-क्रेडेंशियल नीति — न कोई पासवर्ड, न ओटीपी, न बायोमेट्रिक भंडारण।"
                      : "Strict zero-credential retention invariant — zero passwords, OTPs, or biometrics stored."}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 3: Scheme Category Quick-Links */}
      <section className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {language === "hi" ? "योजना श्रेणियां" : "Browse Welfare by Category"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === "hi" ? "अपनी आवश्यकता अनुसार श्रेणी चुनें और तुरंत योजनाएं देखें।" : "Filter across agriculture, higher education, healthcare, livelihood, and housing."}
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
                  <span className="text-[10px] font-semibold opacity-75">{cat.count}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CHAPTER 4: How SAHAYAK Works (4 Dignified Steps) */}
      <section className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {t.landing.howItWorksTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            A dignified, transparent journey from scheme discovery to official application.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Step 1 */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-sky-300 dark:hover:border-sky-700 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {t.landing.step1Title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.step1Desc}
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-teal-300 dark:hover:border-teal-700 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {t.landing.step2Title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.step2Desc}
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-amber-300 dark:hover:border-amber-700 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {t.landing.step3Title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.step3Desc}
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-purple-300 dark:hover:border-purple-700 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
              4
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {t.landing.step4Title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.step4Desc}
            </p>
          </div>
        </div>
      </section>

      {/* CHAPTER 5: Interactive Feature Spotlights */}
      <section className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {language === "hi" ? "मुख्य तकनीकी विशेषताएं" : "Core Technical Capabilities"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === "hi" ? "पारदर्शिता और सुरक्षा के साथ निर्मित आधुनिक तकनीक।" : "Built on principles of explainability, privacy, and zero hallucination."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Rules Engine */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              {language === "hi" ? "व्याख्यात्मक नियम इंजन" : "Explainable Rules Engine"}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {language === "hi"
                ? "पात्रता निर्णय कभी भी किसी LLM पर नहीं छोड़े जाते। हमारा इंजन 4 स्पष्ट परिणाम देता है: पात्र, अपात्र, अधिक जानकारी चाहिए, या नियमों का सत्यापन आवश्यक है।"
                : "Eligibility decisions are 100% deterministic code. Returns 4 clear outcomes: Likely Eligible, Likely Not Eligible, More Info Needed, or Rules Need Verification."}
            </p>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-[11px] font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
              age &gt;= 21 &amp;&amp; income &lt; 250000
            </div>
          </div>

          {/* Card 2: Document Vault & DigiLocker */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <ScanLine className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              {language === "hi" ? "दस्तावेज वॉल्ट व डिजीलॉकर सैंडबॉक्स" : "Document Vault & DigiLocker"}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {language === "hi"
                ? "कैमरा से स्कैन करें, फ़ाइलें अपलोड करें या डिजीलॉकर डेमो सैंडबॉक्स (DL-DEMO-1001 से 1005) से सीधे दस्तावेज़ लाएं। नागरिक समीक्षा के बिना कोई डेटा अंतिम नहीं माना जाता।"
                : "In-browser camera capture, multi-format OCR extraction, and synthetic DigiLocker sandbox with 5 stable test personas. Citizen confirmation gate guarantees accuracy."}
            </p>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-[11px] font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
              SHA-256 Verified • Citizen Draft Gate
            </div>
          </div>

          {/* Card 3: Multilingual RAG Assistant */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <BotMessageSquare className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              {language === "hi" ? "द्विभाषी RAG सहायक व वॉइस" : "Multilingual RAG Assistant"}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {language === "hi"
                ? "हिंदी व अंग्रेजी में बोलकर या लिखकर सवाल पूछें। आधिकारिक राजपत्र उद्धरणों (Citations) के साथ जवाब पाएं तथा चैट के अंदर ही अनुकूली प्रश्नों के उत्तर दें।"
                : "Speech-to-text in Hindi and English. Every answer is grounded in official government gazettes with verifiable citations and inline interactive adaptive questions."}
            </p>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-[11px] font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
              Web Speech API • Official Gazette Citations
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 6: 1-Click Demo Personas */}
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
            {language === "hi" ? "जज व परीक्षक किसी भी प्रोफाइल को चुनकर तुरंत पात्रता व योजना मिलान देख सकते हैं।" : "Click any pre-seeded persona to inspect tailored scheme matching and eligibility rules."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {personas.map((p, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4 shadow-xs">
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

      {/* CHAPTER 7: Trust & Invariants Section */}
      <section className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-slate-100 via-sky-50 to-teal-50 dark:from-[#0B111E] dark:via-navy-950 dark:to-teal-950/20 border border-slate-200 dark:border-slate-800 max-w-6xl mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {t.landing.trustBadgeTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left pt-2">
            <div className="flex items-start space-x-3 p-4 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">{t.landing.trust1}</span>
                <span className="text-slate-500">No banking credentials, passwords, or OTPs are requested or saved.</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-4 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">{t.landing.trust2}</span>
                <span className="text-slate-500">OCR text is an unverified draft until you confirm every field.</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-4 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">{t.landing.trust3}</span>
                <span className="text-slate-500">Each household member requires individual consent and separate facts.</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-4 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">{t.landing.trust4}</span>
                <span className="text-slate-500">One-click cleanup ensures shared kiosk users leave no private traces.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 8: FAQ & Final Conversion CTA */}
      <section className="max-w-4xl mx-auto px-4 space-y-12">
        {/* FAQ Accordion */}
        <div className="space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {language === "hi" ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently Asked Questions"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === "hi" ? "सहायक के उपयोग व सुरक्षा से जुड़े मुख्य उत्तर।" : "Key answers about privacy, rules, and government portal navigation."}
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            {faqs.map((faq, fIdx) => (
              <div key={fIdx} className="p-4 sm:p-5">
                <button
                  onClick={() => setOpenFaq(openFaq === fIdx ? null : fIdx)}
                  className="w-full text-left flex items-center justify-between space-x-4 group"
                >
                  <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    {language === "hi" ? faq.qHi : faq.qEn}
                  </span>
                  {openFaq === fIdx ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {openFaq === fIdx && (
                  <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-1">
                    {language === "hi" ? faq.aHi : faq.aEn}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Final CTA Card */}
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-sky-600 via-teal-600 to-amber-600 text-white text-center space-y-6 shadow-xl shadow-sky-600/10">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {language === "hi" ? "आज ही अपने अधिकारों और लाभों को जानें" : "Start Discovering Your Welfare Benefits Today"}
          </h2>
          <p className="text-sm sm:text-base text-white/90 max-w-2xl mx-auto leading-relaxed">
            {language === "hi"
              ? "बिना किसी शुल्क, बिना किसी पासवर्ड और बिना किसी बिचौलिए के सीधे अपनी पात्रता जांचें।"
              : "Zero fees, zero password requests, and zero middlemen. Direct statutory eligibility assessment for all Indian citizens."}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/schemes"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-white text-sky-800 hover:bg-slate-100 shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <Compass className="w-4 h-4 text-sky-600" />
              <span>{language === "hi" ? "योजनाएं खोजें" : "Explore All Schemes"}</span>
            </Link>
            <button
              onClick={handleGuestLaunch}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-white/20 hover:bg-white/30 text-white border border-white/40 transition-all flex items-center justify-center space-x-2"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>{language === "hi" ? "अतिथि सत्र शुरू करें" : "Instant Guest Sandbox"}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
