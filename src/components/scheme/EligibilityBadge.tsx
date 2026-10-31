"use client";

import React from "react";
import { EligibilityOutcome } from "@/lib/db/models";
import { useI18n } from "@/lib/i18n";
import { CheckCircle2, XCircle, AlertCircle, RefreshCw } from "lucide-react";

export function EligibilityBadge({ outcome }: { outcome?: EligibilityOutcome | null }) {
  const { t } = useI18n();

  if (!outcome) {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
        <AlertCircle className="w-3.5 h-3.5 mr-1" />
        Not Assessed
      </span>
    );
  }

  switch (outcome) {
    case "likely_eligible":
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 shadow-xs">
          <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600 dark:text-emerald-400" />
          {t.eligibility.likelyEligible}
        </span>
      );

    case "likely_not_eligible":
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-300 dark:border-rose-800 shadow-xs">
          <XCircle className="w-3.5 h-3.5 mr-1 text-rose-600 dark:text-rose-400" />
          {t.eligibility.likelyNotEligible}
        </span>
      );

    case "needs_more_information":
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-800 shadow-xs">
          <AlertCircle className="w-3.5 h-3.5 mr-1 text-amber-600 dark:text-amber-400" />
          {t.eligibility.needsMoreInfo}
        </span>
      );

    case "rules_need_verification":
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-900 dark:bg-purple-950/70 dark:text-purple-300 border border-purple-300 dark:border-purple-800 shadow-xs">
          <RefreshCw className="w-3.5 h-3.5 mr-1 text-purple-600 dark:text-purple-400" />
          {t.eligibility.rulesNeedVerification}
        </span>
      );
  }
}
