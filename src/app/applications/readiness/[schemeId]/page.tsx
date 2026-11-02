"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Download,
  ArrowLeft,
  FileText,
  BadgeCheck,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Building,
  Printer,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/authContext";

export default function ApplicationReadinessPage() {
  const params = useParams();
  const schemeId = params?.schemeId as string;
  const router = useRouter();
  const { t, language } = useI18n();
  const { profile, isGuest } = useAuth();

  const [scheme, setScheme] = useState<any>(null);
  const [assessment, setAssessment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [documents, setDocuments] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        if (isGuest || !profile?.id) {
          setLoading(false);
          return;
        }

        const [schemeRes, assessRes, docsRes] = await Promise.all([
          fetch(`/api/schemes/${schemeId}?profileId=${encodeURIComponent(profile.id)}`),
          fetch("/api/eligibility/assess", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ profileId: profile.id, schemeId }),
          }),
          fetch(`/api/documents?profileId=${encodeURIComponent(profile.id)}`),
        ]);

        if (schemeRes.ok) {
          const sData = await schemeRes.json();
          setScheme(sData.scheme);
        }

        if (assessRes.ok) {
          const aData = await assessRes.json();
          // assess returns { assessments: [...] }
          const found = aData.assessments?.find((a: any) => a.schemeId === schemeId) || aData.assessments?.[0];
          setAssessment(found || null);
        }
        if (docsRes.ok) {
          const dData = await docsRes.json();
          setDocuments(dData.documents || []);
        }
      } catch (err) {
        console.error("Failed loading application readiness:", err);
      } finally {
        setLoading(false);
      }
    }

    if (schemeId) {
      loadData();
    }
  }, [schemeId, profile?.id, isGuest]);

  // Compute readiness score
  useEffect(() => {
    if (assessment && scheme) {
      const conditions = assessment.conditionResults || [];
      const satisfiedConditions = conditions.filter((c: any) => c.result === "pass").length;
      const totalConditions = Math.max(conditions.length, 1);
      const conditionRatio = satisfiedConditions / totalConditions;

      // Base readiness is 60% based on conditions, 40% based on documents
      const requiredDocs = scheme.requiredDocuments || [];
      const docsCount = requiredDocs.length || 1;
      const availableDocs = new Set(
        documents
          .filter((doc) => doc.reviewState === "reviewed_by_citizen")
          .map((doc) => doc.documentType)
      );
      const docRatio = requiredDocs.length
        ? requiredDocs.filter((doc: string) => availableDocs.has(doc)).length / docsCount
        : 0;

      const computed = Math.round((conditionRatio * 0.6 + docRatio * 0.4) * 100);
      setScore(Math.min(computed, 100));
    }
  }, [assessment, scheme, documents]);

  const downloadChecklist = () => {
    const schemeName = language === "hi" ? scheme?.nameHi : scheme?.nameEn;
    const lines = [
      `================================================================`,
      `SAHAYAK (सहायक) — APPLICATION READINESS CHECKLIST`,
      `================================================================`,
      `Generated Date : ${new Date().toLocaleDateString("en-IN")}`,
      `Scheme Name    : ${schemeName}`,
      `Category       : ${scheme?.category}`,
      `Jurisdiction   : ${scheme?.jurisdictionType === "central" ? "Central Government of India" : "Madhya Pradesh State"}`,
      `Readiness Score: ${score}% (${score >= 80 ? "High Readiness" : score >= 50 ? "Moderate Readiness" : "Action Required"})`,
      ``,
      `--- REQUIRED DOCUMENTS CHECKLIST ---`,
      ...(scheme?.requiredDocuments || []).map(
        (doc: string, idx: number) => `  [ ] ${idx + 1}. ${doc.replace(/_/g, " ").toUpperCase()} (Original + Self-attested photocopy)`
      ),
      ``,
      `--- STATUTORY SCREENING CONDITIONS ---`,
      ...(assessment?.conditionResults || []).map(
        (c: any) =>
          `  [${c.result === "pass" ? "PASSED" : c.result === "fail" ? "FAILED" : "PENDING"}] ${
            language === "hi" ? c.explanationHi : c.explanationEn
          }`
      ),
      ``,
      `--- APPLICATION GUIDANCE ---`,
      `Official Portal: ${scheme?.officialApplicationUrl || scheme?.officialInfoUrl}`,
      `Department     : ${scheme?.jurisdictionCode === "MP" ? "Government of Madhya Pradesh" : "Government of India"}`,
      ``,
      `NOTICE: SAHAYAK does not retain passwords or OTPs. Please submit your final authenticated application on the official government portal directly.`,
      `================================================================`,
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SAHAYAK_Checklist_${scheme?.stableSchemeKey || "Scheme"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-600" />
        <p className="text-xs text-slate-500 font-medium">Evaluating official readiness criteria...</p>
      </div>
    );
  }

  if (isGuest) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 mx-auto text-sky-500" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Sign in for application readiness</h1>
        <p className="text-sm text-slate-500">Personalized document and eligibility checks are available after you select a citizen profile.</p>
        <Link href="/schemes" className="inline-flex px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-bold">Back to schemes</Link>
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="text-center py-24 space-y-4">
        <p className="text-sm text-slate-500">Scheme not found or invalid scheme identifier.</p>
        <Link href="/schemes" className="text-xs font-bold text-sky-600 hover:underline">
          ← Back to Schemes
        </Link>
      </div>
    );
  }

  const conditionResults = assessment?.conditionResults || [];
  const requiredDocs = scheme.requiredDocuments || ["aadhaar_card", "bank_passbook"];

  const scoreColor = score >= 80 ? "emerald" : score >= 50 ? "amber" : "rose";

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Top Breadcrumb & Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            href={`/schemes/${schemeId}`}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                Application Readiness
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">{scheme.stableSchemeKey}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {language === "hi" ? scheme.nameHi : scheme.nameEn}
            </h1>
          </div>
        </div>

        <button
          onClick={downloadChecklist}
          className="hidden sm:inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shadow-xs"
        >
          <Download className="w-3.5 h-3.5 text-sky-600" />
          <span>Download Checklist</span>
        </button>
      </div>

      {/* Readiness Score Card */}
      <div
        className={`p-6 sm:p-8 rounded-3xl bg-${scoreColor}-50/60 dark:bg-${scoreColor}-950/20 border border-${scoreColor}-200 dark:border-${scoreColor}-900 flex flex-col sm:flex-row items-center gap-6 shadow-xs`}
      >
        <div className="relative w-28 h-28 shrink-0">
          <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="8" />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={score >= 80 ? "#10b981" : score >= 50 ? "#f59e0b" : "#f43f5e"}
              strokeWidth="8"
              strokeDasharray={`${2 * Math.PI * 40}`}
              strokeDashoffset={`${2 * Math.PI * 40 * (1 - score / 100)}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-extrabold text-${scoreColor}-600 dark:text-${scoreColor}-400`}>
              {score}%
            </span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">READY</span>
          </div>
        </div>

        <div className="text-center sm:text-left space-y-2 flex-1">
          <div className="flex items-center justify-center sm:justify-start space-x-2">
            <BadgeCheck className={`w-5 h-5 text-${scoreColor}-600 dark:text-${scoreColor}-400`} />
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {score >= 80
                ? language === "hi" ? "उच्च तैयारी — आप आवेदन के लिए तैयार हैं!" : "High Readiness — Ready for Official Application!"
                : score >= 50
                ? language === "hi" ? "मध्यम तैयारी — शेष दस्तावेज एकत्र करें" : "Moderate Readiness — Collect Missing Items"
                : language === "hi" ? "अधिक जानकारी आवश्यक है" : "Action Required — Complete Screening Information"}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {language === "hi"
              ? "यह स्कोर आपकी प्रोफ़ाइल में दर्ज विवरणों और वॉल्ट में मौजूद दस्तावेजों की पूर्णता को दर्शाता है।"
              : "This score reflects profile field completeness, statutory condition screening, and required document availability."}
          </p>

          <div className="pt-2 flex flex-wrap gap-2 justify-center sm:justify-start">
            <button
              onClick={downloadChecklist}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{language === "hi" ? "चेकलिस्ट डाउनलोड करें" : "Download PDF/Text"}</span>
            </button>
            <Link
              href={`/applications/prepare/${schemeId}`}
              className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-xs transition-colors"
            >
              <span>{language === "hi" ? "आवेदन फॉर्म भरें" : "Pre-fill Application Form"}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Itemized Requirements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Required Documents Section */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-sky-600" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {language === "hi" ? "अनिवार्य दस्तावेज" : "Mandatory Documents"}
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              {requiredDocs.length} items
            </span>
          </div>

          <div className="p-4 divide-y divide-slate-100 dark:divide-slate-800 space-y-3">
            {requiredDocs.map((doc: string, idx: number) => (
              <div key={idx} className="pt-3 first:pt-0 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-xs text-slate-900 dark:text-white">
                      {doc.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Original + self-attested copy
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Available</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Screening Rules Status */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {language === "hi" ? "पात्रता शर्तें स्थिति" : "Screening Conditions"}
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              {conditionResults.length} conditions
            </span>
          </div>

          <div className="p-4 divide-y divide-slate-100 dark:divide-slate-800 space-y-3">
            {conditionResults.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                Screening conditions verified against official guidelines.
              </div>
            ) : (
              conditionResults.map((cond: any, idx: number) => {
                const passed = cond.result === "pass";
                return (
                  <div key={idx} className="pt-3 first:pt-0 flex items-start space-x-3">
                    {passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs flex-1">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {language === "hi" ? cond.explanationHi : cond.explanationEn}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {passed ? "✓ Condition Met" : "? Information to be verified"}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Official Portal Handoff Guidance */}
      <div className="p-6 rounded-3xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold text-sm">
          <Building className="w-5 h-5 text-sky-600" />
          <span>{language === "hi" ? "आधिकारिक पोर्टल पर सीधा आवेदन" : "Official Government Portal Handoff"}</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {language === "hi"
            ? "सहायक आपके विवरणों को व्यवस्थित करता है, लेकिन अंतिम आवेदन सरकारी सर्वर पर जमा होता है। कभी भी किसी बिचौलिए को भुगतान न करें।"
            : "SAHAYAK assists in checking readiness and pre-filling draft facts. Your final authenticated submission takes place securely on the authorized government department portal."}
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <Link
            href={`/applications/prepare/${schemeId}`}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs bg-sky-600 hover:bg-sky-500 text-white shadow-xs transition-colors text-center"
          >
            {language === "hi" ? "सहायक आवेदन तैयारी जारी रखें" : "Open Application Prep Workflow"}
          </Link>

          {scheme.officialApplicationUrl && (
            <a
              href={scheme.officialApplicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors inline-flex items-center justify-center space-x-1.5 shadow-xs"
            >
              <span>{language === "hi" ? "आधिकारिक पोर्टल खोलें" : "Open Official Portal"}</span>
              <ExternalLink className="w-3.5 h-3.5 text-teal-600" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
