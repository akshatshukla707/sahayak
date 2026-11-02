"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { ConditionResultView } from "@/components/scheme/ConditionResultView";
import { EligibilityBadge } from "@/components/scheme/EligibilityBadge";
import { ChecklistExporter } from "@/components/scheme/ChecklistExporter";
import { OfficialPortalModal } from "@/components/scheme/OfficialPortalModal";
import {
  ArrowLeft,
  Building,
  ExternalLink,
  ShieldCheck,
  FileCheck2,
  BotMessageSquare,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  Lock,
} from "lucide-react";
import Link from "next/link";

export default function SchemeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t, language } = useI18n();
  const { profile, isGuest } = useAuth();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchScheme = async () => {
    setLoading(true);
    try {
      // Guests should only fetch scheme info, never personal assessment
       const profileParam = !isGuest && profile?.id ? `?profileId=${encodeURIComponent(profile.id)}` : "";
      const res = await fetch(`/api/schemes/${params.id}${profileParam}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScheme();
  }, [params.id, profile?.id, isGuest]);

  if (loading) {
    return (
      <div className="text-center py-20 text-xs text-slate-500">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-sky-500" />
        <span>Loading verified scheme rules...</span>
      </div>
    );
  }

  if (!data?.scheme) {
    return (
      <div className="p-8 text-center">
        <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-amber-500" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Scheme not found</p>
        <p className="text-xs text-slate-500 mb-4">
          The scheme ID <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-rose-500">{params.id}</code> could not be located in the verified scheme registry.
        </p>
        <Link href="/schemes" className="text-sky-600 underline text-xs">
          ← Browse all schemes
        </Link>
      </div>
    );
  }

  const { scheme, ruleVersion, sources, assessment } = data;
  const title = language === "hi" ? scheme.nameHi : scheme.nameEn;
  const benefit = language === "hi" ? scheme.benefitSummaryHi : scheme.benefitSummaryEn;
  const description = language === "hi" ? scheme.shortDescriptionHi : scheme.shortDescriptionEn;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Back Button */}
      <Link
        href="/schemes"
        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t.common.back} to Scheme Discovery</span>
      </Link>

      {/* Main Header Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
              {scheme.category.replace("_", " ")}
            </span>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
              {scheme.jurisdictionType === "central" ? "Central Government" : `${scheme.jurisdictionCode} State Scheme`}
            </span>
          </div>

          {/* ——— GUEST ELIGIBILITY GUARD ——— */}
          {isGuest ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                {language === "hi"
                  ? "व्यक्तिगत पात्रता जांचने के लिए साइन इन करें"
                  : "Sign in to check your personalised eligibility"}
              </span>
               <Link href="/login" className="font-bold underline underline-offset-2 ml-1">
                {language === "hi" ? "साइन इन" : "Sign in"}
              </Link>
            </div>
          ) : (
            <EligibilityBadge outcome={assessment?.outcome} />
          )}
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
          {title}
        </h1>

        <div className="p-4 rounded-xl bg-gradient-to-r from-sky-50 to-teal-50 dark:from-sky-950/40 dark:to-teal-950/40 border border-sky-100 dark:border-sky-900/40 text-xs text-sky-950 dark:text-sky-200 space-y-1">
          <span className="font-bold text-sky-700 dark:text-sky-300 block">
            {language === "hi" ? "योजना का लाभ (Benefit Summary):" : "Benefit Summary:"}
          </span>
          <p className="leading-relaxed">{benefit}</p>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {description}
        </p>

        {/* Action CTAs */}
        <div className="pt-2 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <ChecklistExporter scheme={scheme} />
            <OfficialPortalModal
              schemeName={title}
              officialApplicationUrl={scheme.officialApplicationUrl}
              officialInfoUrl={scheme.officialInfoUrl}
              departmentName={scheme.jurisdictionType === "central" ? "Central Ministry" : `${scheme.jurisdictionCode} State Department`}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Link
              href={`/schemes/${scheme.id}/assistant`}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors"
            >
              <BotMessageSquare className="w-4 h-4 text-teal-500" />
              <span>{language === "hi" ? "योजना सहायक से पूछें" : t.eligibility.askAssistantAboutScheme}</span>
            </Link>

            {!isGuest && (
              <Link
                href={`/applications/prepare/${scheme.id}`}
                className="flex items-center space-x-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-sm shadow-sky-600/20 transition-all"
              >
                <span>{t.eligibility.proceedToApplication}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Explainable Eligibility Breakdown */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <span>{t.eligibility.title}</span>
          </h2>
          <span className="text-[11px] text-slate-400 italic">
            Deterministic Rule Engine (Non-LLM)
          </span>
        </div>

        {isGuest ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <Lock className="w-10 h-10 text-amber-400" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {language === "hi"
                ? "व्यक्तिगत पात्रता जांच के लिए साइन इन आवश्यक है"
                : "Sign in to check your personalised eligibility"}
            </p>
            <p className="text-xs text-slate-500 max-w-sm">
              {language === "hi"
                ? "अतिथि उपयोगकर्ताओं को 'संभवतः पात्र' या पूर्व-गणना पात्रता डैशबोर्ड नहीं दिखाया जाएगा।"
                : "Guest users will never see 'Likely Eligible' or pre-calculated eligibility results. Create a free account for personalised guidance."}
            </p>
            <Link
              href="/login?mode=register"
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-sky-600 hover:bg-sky-500 text-white transition-all"
            >
              {language === "hi" ? "खाता बनाएं / साइन इन करें" : "Create Account or Sign In"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <p className="text-[11px] text-slate-400 mt-1">
              {language === "hi" ? "नीचे सामान्य पात्रता शर्तें देख सकते हैं" : "You can still read the general eligibility criteria below."}
            </p>
          </div>
        ) : assessment ? (
          <ConditionResultView assessment={assessment} />
        ) : (
          <p className="text-xs text-slate-500">Evaluation pending for this scheme.</p>
        )}
      </div>

      {/* General Eligibility Summary visible to guests */}
      {ruleVersion?.conditions && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {language === "hi" ? "सामान्य पात्रता शर्तें" : "General Eligibility Conditions"}
          </h3>
          <ul className="space-y-1.5">
            {ruleVersion.conditions.map((cond: any, i: number) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                <span>
                  {language === "hi"
                    ? cond.explanationHi || cond.labelHi || cond.label || cond.factKey
                    : cond.explanationEn || cond.label || cond.factKey}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Official Sources and Gazette References */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Verified Official Gazette & Source Registry
        </h3>
        <div className="space-y-2 text-xs">
          {sources?.map((src: any) => (
            <div
              key={src.id}
              className="p-3 rounded-xl bg-slate-50 dark:bg-navy-900/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2"
            >
              <div>
                <span className="font-semibold text-slate-900 dark:text-white block">
                  {src.sourceTitle}
                </span>
                <span className="text-[11px] text-slate-500">
                  Publisher: {src.publisher} | Checked on: {src.checkedAt} by {src.checkedBy}
                </span>
              </div>
              <a
                href={src.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1 text-sky-600 dark:text-sky-400 hover:underline font-semibold"
              >
                <span>View Source</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
