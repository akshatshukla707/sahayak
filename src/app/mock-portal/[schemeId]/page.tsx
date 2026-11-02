"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import {
  ShieldAlert,
  Building,
  CheckCircle,
  Lock,
  ArrowLeft,
  Sparkles,
  ClipboardCheck,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/authContext";

interface SchemePortalMeta {
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  bgClass: string;
  refPrefix: string;
  systemName: string;
}

const PORTAL_META_MAP: Record<string, SchemePortalMeta> = {
  scheme_pm_kisan: {
    titleEn: "PRADHAN MANTRI KISAN SAMMAN NIDHI (PM-KISAN)",
    titleHi: "प्रधानमंत्री किसान सम्मान निधि (पीएम-किसान)",
    subtitleEn: "Department of Agriculture & Farmers Welfare, Government of India",
    subtitleHi: "कृषि एवं किसान कल्याण विभाग, भारत सरकार",
    bgClass: "bg-emerald-800",
    refPrefix: "PMK",
    systemName: "PM-KISAN State/Sub-District Revenue Verification System",
  },
  scheme_pmay_g: {
    titleEn: "PRADHAN MANTRI AWAAS YOJANA - GRAMIN (PMAY-G)",
    titleHi: "प्रधानमंत्री आवास योजना - ग्रामीण (पीएमएवाई-जी)",
    subtitleEn: "Ministry of Rural Development, Government of India (AwaasSoft)",
    subtitleHi: "ग्रामीण विकास मंत्रालय, भारत सरकार (आवास-सॉफ्ट)",
    bgClass: "bg-amber-800",
    refPrefix: "PMAYG",
    systemName: "PMAY-G AwaasSoft Rural Housing Verification System",
  },
  scheme_mp_ladli_behna: {
    titleEn: "MUKHYAMANTRI LADLI BEHNA YOJANA",
    titleHi: "मुख्यमंत्री लाड़ली बहना योजना",
    subtitleEn: "Department of Women & Child Development, Government of Madhya Pradesh",
    subtitleHi: "महिला एवं बाल विकास विभाग, मध्य प्रदेश शासन",
    bgClass: "bg-pink-800",
    refPrefix: "MPLB",
    systemName: "Samagra e-KYC & DBT Portal, Madhya Pradesh",
  },
  scheme_pm_jay: {
    titleEn: "AYUSHMAN BHARAT PRADHAN MANTRI JAN AROGYA YOJANA (AB-PMJAY)",
    titleHi: "आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (पीएम-जय)",
    subtitleEn: "National Health Authority, Ministry of Health and Family Welfare",
    subtitleHi: "राष्ट्रीय स्वास्थ्य प्राधिकरण, स्वास्थ्य एवं परिवार कल्याण मंत्रालय",
    bgClass: "bg-sky-800",
    refPrefix: "ABPMJ",
    systemName: "National Health Authority (NHA) Beneficiary Verification System",
  },
  scheme_nsap_ignoaps: {
    titleEn: "NATIONAL SOCIAL ASSISTANCE PROGRAMME (NSAP - IGNOAPS)",
    titleHi: "राष्ट्रीय सामाजिक सहायता कार्यक्रम (एनएसएपी - वृद्धावस्था पेंशन)",
    subtitleEn: "Ministry of Rural Development, Government of India",
    subtitleHi: "ग्रामीण विकास मंत्रालय, भारत सरकार",
    bgClass: "bg-indigo-800",
    refPrefix: "NSAP",
    systemName: "NSAP Social Security Direct Benefit Transfer System",
  },
};

const GENERIC_PORTAL_META: SchemePortalMeta = {
  titleEn: "OFFICIAL GOVERNMENT APPLICATION DEMONSTRATION",
  titleHi: "आधिकारिक सरकारी आवेदन डेमो",
  subtitleEn: "SAHAYAK preparation demo — not an official government portal",
  subtitleHi: "सहायक तैयारी डेमो — आधिकारिक सरकारी पोर्टल नहीं",
  bgClass: "bg-slate-800",
  refPrefix: "DEMO",
  systemName: "SAHAYAK Application Preparation Demo",
};

export default function MockGovernmentPortalPage() {
  const params = useParams();
  const schemeId = params.schemeId as string;
  const router = useRouter();
  const { t, language } = useI18n();
  const { profile, isGuest } = useAuth();

  const [prepData, setPrepData] = useState<any>(null);
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaGenerated, setCaptchaGenerated] = useState("7X9K2");
  const [submitting, setSubmitting] = useState(false);
  const [successReference, setSuccessReference] = useState<string | null>(null);

  const portalMeta = PORTAL_META_MAP[schemeId] || GENERIC_PORTAL_META;

  useEffect(() => {
    const raw = sessionStorage.getItem(`sahayak_prep_${schemeId}`);
    if (raw) {
      try {
        setPrepData(JSON.parse(raw));
      } catch (e) {
        console.error(e);
      }
    }
  }, [schemeId]);

  const handlePortalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isGuest || !profile?.id) {
      alert(language === "hi" ? "डेमो आवेदन के लिए पहले साइन इन करें।" : "Sign in before recording a demo application.");
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captchaGenerated) {
      alert("Please enter the correct verification code (CAPTCHA).");
      return;
    }

    setSubmitting(true);
    const generatedRef = `${portalMeta.refPrefix}-***${Math.floor(100 + Math.random() * 900)}`;

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile.id,
          schemeId,
          referenceNumber: generatedRef,
          mappedFieldValues: prepData?.fields.reduce((acc: any, f: any) => {
            acc[f.portalFieldId] = f.proposedValue;
            return acc;
          }, {}),
          statusSource: "official_portal_checked_by_user",
        }),
      });

      if (res.ok) {
        setSuccessReference(generatedRef);
      } else {
        alert("Submission failed to record");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Simulation Banner Notice (Mandatory per Section 12) */}
      <div className="p-3.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-900 dark:text-purple-200 text-xs flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <span className="font-bold uppercase tracking-wider">Simulated Government Portal:</span>
          <span>
            {language === "hi"
              ? `यह आधिकारिक ${portalMeta.titleHi} प्रक्रिया का एक सुरक्षित प्रदर्शन एडाप्टर है।`
              : `This is a demonstration adapter for the official ${portalMeta.titleEn} workflow.`}
          </span>
        </div>
        <Link
          href={`/applications/prepare/${schemeId}`}
          className="flex items-center space-x-1 font-semibold text-sky-600 dark:text-sky-400 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to SAHAYAK</span>
        </Link>
      </div>

      {successReference ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-[#111827] border border-emerald-300 dark:border-emerald-800 text-center space-y-4 max-w-xl mx-auto shadow-xl">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 mx-auto">
            <CheckCircle className="w-10 h-10" />
          </div>

          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {language === "hi" ? "आवेदन सफलतापूर्वक जमा हुआ!" : "Application Submitted Successfully!"}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {language === "hi"
              ? `आपका आवेदन ${portalMeta.systemName} द्वारा प्राप्त कर लिया गया है।`
              : `Your application was received by the ${portalMeta.systemName}.`}
          </p>

          <div className="p-4 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-800 font-mono text-sm font-bold text-slate-900 dark:text-sky-300">
            Reference Acknowledgement Number: {successReference}
          </div>

          <div className="pt-2 flex justify-center space-x-3">
            <Link
              href="/applications"
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-sky-600 hover:bg-sky-500 text-white shadow-md transition-all flex items-center space-x-1.5"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>{language === "hi" ? "आवेदन डैशबोर्ड में ट्रैक करें" : "Track in Application Dashboard"}</span>
            </Link>
          </div>
        </div>
      ) : (
        /* Mock Official Portal Form */
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-300 dark:border-slate-800 shadow-md overflow-hidden">
          {/* Government Portal Header Bar */}
          <div className={`${portalMeta.bgClass} text-white p-4 flex items-center justify-between`}>
            <div className="flex items-center space-x-3">
              <Building className="w-8 h-8 text-amber-300" />
              <div>
                <h1 className="text-sm font-bold tracking-tight">
                  {language === "hi" ? portalMeta.titleHi : portalMeta.titleEn}
                </h1>
                <p className="text-[10px] text-slate-200">
                  {language === "hi" ? portalMeta.subtitleHi : portalMeta.subtitleEn}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-[10px] bg-black/30 px-2.5 py-1 rounded border border-white/20">
              <Lock className="w-3 h-3 text-emerald-300" />
              <span>256-bit SSL Certified</span>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handlePortalSubmit} className="p-6 space-y-6 text-xs">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {language === "hi" ? "आधिकारिक ऑनलाइन आवेदन प्रपत्र" : "Official Online Registration Form"}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                {language === "hi"
                  ? "सहायक एप्लिकेशन एजेंट द्वारा आपकी सत्यापित प्रोफ़ाइल से स्वतः भरा गया।"
                  : "Pre-filled automatically by SAHAYAK Application Agent using your reviewed facts."}
              </p>
            </div>

            {/* Grid of Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prepData?.fields.map((f: any) => (
                <div key={f.portalFieldId} className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      {language === "hi" ? f.fieldLabelHi : f.fieldLabelEn}:
                    </label>
                    <span className="text-[10px] text-sky-600 dark:text-sky-400 font-mono">
                      (from {f.provenance})
                    </span>
                  </div>
                  <input
                    type="text"
                    defaultValue={f.proposedValue || ""}
                    required={f.isRequired}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:ring-1 focus:ring-sky-500"
                  />
                </div>
              ))}
            </div>

            {/* Human Verification (CAPTCHA) */}
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-navy-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
              <label className="block font-bold text-slate-800 dark:text-slate-200">
                Security Verification / कैप्चा कोड दर्ज करें:
              </label>
              <div className="flex items-center space-x-3">
                <div className="px-4 py-2 bg-slate-300 dark:bg-slate-700 rounded-lg font-mono font-extrabold text-base tracking-widest text-slate-900 dark:text-white select-none border border-slate-400">
                  {captchaGenerated}
                </div>
                <input
                  type="text"
                  placeholder="Enter captcha text"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  required
                  className="px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs w-44"
                />
              </div>
            </div>

            {/* Final Submission Button */}
            <div className="pt-2 flex justify-end space-x-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
              >
                {submitting
                  ? (language === "hi" ? "आधिकारिक पोर्टल पर भेजा जा रहा है..." : "Submitting to Official System...")
                  : (language === "hi" ? "आधिकारिक पोर्टल पर आवेदन जमा करें" : "Submit Application to Official Portal")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
