"use client";

import React from "react";
import { EligibilityAssessment } from "@/lib/db/models";
import { useI18n } from "@/lib/i18n";
import { Check, X, HelpCircle, ExternalLink, ShieldCheck, Calendar, BookmarkCheck } from "lucide-react";

export function ConditionResultView({ assessment }: { assessment: EligibilityAssessment }) {
  const { t, language } = useI18n();

  const passed = assessment.conditionResults.filter((c) => c.result === "pass");
  const failed = assessment.conditionResults.filter((c) => c.result === "fail");
  const unknowns = assessment.conditionResults.filter((c) => c.result === "unknown");

  return (
    <div className="space-y-6">
      {/* Overview Metadata Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {t.common.ruleVersion}:
          </span>
          <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 font-mono font-bold">
            v{assessment.ruleVersionNumber}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-slate-600 dark:text-slate-400">
            {t.common.lastChecked}: <span className="font-semibold text-slate-800 dark:text-slate-200">{assessment.lastVerifiedDate}</span>
          </span>
        </div>
        <a
          href={assessment.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-1 text-sky-600 dark:text-sky-400 hover:underline font-semibold"
        >
          <span>{t.common.source}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Conditions Failed (if any) */}
      {failed.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-bold text-rose-700 dark:text-rose-400 flex items-center space-x-1.5">
            <X className="w-4 h-4" />
            <span>{t.eligibility.conditionsFailed} ({failed.length})</span>
          </h4>
          <div className="space-y-2">
            {failed.map((cond) => (
              <div
                key={cond.conditionId}
                className="p-3 rounded-lg bg-rose-50/80 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-xs space-y-1"
              >
                <div className="flex items-start justify-between">
                  <p className="font-semibold text-rose-900 dark:text-rose-200">
                    {language === "hi" ? cond.explanationHi : cond.explanationEn}
                  </p>
                  <span className="px-1.5 py-0.5 rounded bg-rose-200 dark:bg-rose-900 text-rose-900 dark:text-rose-300 text-[10px] uppercase font-bold">
                    {cond.isMandatory ? t.common.mandatory : t.common.optional}
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                  Reference: {cond.officialReference}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Missing or Unknown Facts */}
      {unknowns.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center space-x-1.5">
            <HelpCircle className="w-4 h-4" />
            <span>{t.eligibility.missingInformation} ({unknowns.length})</span>
          </h4>
          <div className="space-y-2">
            {unknowns.map((cond) => (
              <div
                key={cond.conditionId}
                className="p-3 rounded-lg bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs space-y-1"
              >
                <div className="flex items-start justify-between">
                  <p className="font-semibold text-amber-950 dark:text-amber-200">
                    {language === "hi" ? cond.explanationHi : cond.explanationEn}
                  </p>
                  <span className="px-1.5 py-0.5 rounded bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-300 text-[10px] uppercase font-bold">
                    {t.common.reviewRequired}
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                  Official Rule: {cond.officialReference}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Conditions Satisfied */}
      {passed.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 flex items-center space-x-1.5">
            <Check className="w-4 h-4" />
            <span>{t.eligibility.conditionsSatisfied} ({passed.length})</span>
          </h4>
          <div className="space-y-2">
            {passed.map((cond) => (
              <div
                key={cond.conditionId}
                className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 text-xs space-y-1"
              >
                <div className="flex items-start justify-between">
                  <p className="font-semibold text-emerald-900 dark:text-emerald-200">
                    {language === "hi" ? cond.explanationHi : cond.explanationEn}
                  </p>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300 text-[10px] uppercase font-bold">
                    Pass
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Provenance: <strong className="text-slate-700 dark:text-slate-300">{cond.provenance || "citizen_entered"}</strong></span>
                  <span>Ref: {cond.officialReference}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
