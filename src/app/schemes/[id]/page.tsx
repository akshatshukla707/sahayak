"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { ConditionResultView } from "@/components/scheme/ConditionResultView";
import { EligibilityBadge } from "@/components/scheme/EligibilityBadge";
import { ChecklistExporter } from "@/components/scheme/ChecklistExporter";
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
} from "lucide-react";
import Link from "next/link";

export default function SchemeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t, language } = useI18n();
  const { profile } = useAuth();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchScheme = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/schemes/${params.id}?profileId=${profile?.id || "prof_demo_citizen"}`);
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
  }, [params.id, profile?.id]);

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
      <div className="p-8 text-center text-xs text-slate-500">
        Scheme not found.{" "}
        <Link href="/schemes" className="text-sky-600 underline">
          Back to schemes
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

          <EligibilityBadge outcome={assessment?.outcome} />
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
          <ChecklistExporter scheme={scheme} />

          <div className="flex items-center space-x-2">
            <Link
              href="/assistant"
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors"
            >
              <BotMessageSquare className="w-4 h-4 text-teal-500" />
              <span>{t.eligibility.askAssistantAboutScheme}</span>
            </Link>

            <Link
              href={`/applications/prepare/${scheme.id}`}
              className="flex items-center space-x-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-sm shadow-sky-600/20 transition-all"
            >
              <span>{t.eligibility.proceedToApplication}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Explainable Eligibility Breakdown (Feature 2) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <span>{t.eligibility.title}</span>
          </h2>
          <span className="text-[11px] text-slate-400 italic">
            Deterministic Rule Engine Outcome (Non-LLM)
          </span>
        </div>

        {assessment ? (
          <ConditionResultView assessment={assessment} />
        ) : (
          <p className="text-xs text-slate-500">Evaluation pending for this scheme.</p>
        )}
      </div>

      {/* Official Sources and Gazette References */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Verified Official Gazette & Source Registry
        </h3>
        <div className="space-y-2 text-xs">
          {sources.map((src: any) => (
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
