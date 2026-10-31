"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Scheme, EligibilityAssessment } from "@/lib/db/models";
import { useI18n } from "@/lib/i18n";
import { EligibilityBadge } from "./EligibilityBadge";
import { ChecklistExporter } from "./ChecklistExporter";
import {
  Volume2,
  VolumeX,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Building,
  FileCheck2,
} from "lucide-react";

interface SchemeCardProps {
  scheme: Scheme;
  assessment?: EligibilityAssessment | null;
}

export function SchemeCard({ scheme, assessment }: SchemeCardProps) {
  const { t, language } = useI18n();
  const [isPlaying, setIsPlaying] = useState(false);

  const title = language === "hi" ? scheme.nameHi : scheme.nameEn;
  const description = language === "hi" ? scheme.shortDescriptionHi : scheme.shortDescriptionEn;
  const benefit = language === "hi" ? scheme.benefitSummaryHi : scheme.benefitSummaryEn;

  const handleReadAloud = () => {
    if ("speechSynthesis" in window) {
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        return;
      }

      window.speechSynthesis.cancel();
      const textToSpeak = `${title}. ${benefit}. ${description}`;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
      utterance.rate = 0.95;

      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-sky-300 dark:hover:border-sky-700 transition-all duration-200">
      <div>
        {/* Header Tags */}
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {scheme.category.replace("_", " ")}
            </span>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300 border border-sky-200 dark:border-sky-800 flex items-center space-x-1">
              <Building className="w-3 h-3" />
              <span>{scheme.jurisdictionType === "central" ? "Central Govt" : `${scheme.jurisdictionCode} State`}</span>
            </span>
          </div>

          <EligibilityBadge outcome={assessment?.outcome} />
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 leading-snug">
          {title}
        </h3>

        {/* Benefit Summary Highlight Card */}
        <div className="mb-3 p-3 rounded-xl bg-gradient-to-r from-sky-50 to-teal-50 dark:from-sky-950/40 dark:to-teal-950/40 border border-sky-100 dark:border-sky-900/40 text-xs text-sky-950 dark:text-sky-200">
          <span className="font-bold text-sky-700 dark:text-sky-300 mr-1">
            {language === "hi" ? "योजना का लाभ:" : "Benefit:"}
          </span>
          <span>{benefit}</span>
        </div>

        {/* Short Description */}
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 line-clamp-2 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Footer & Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs">
          {/* Read Aloud Button */}
          <button
            onClick={handleReadAloud}
            className="flex items-center space-x-1.5 text-xs text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400 font-medium transition-colors"
            title={isPlaying ? t.common.stopReading : t.common.readAloud}
          >
            {isPlaying ? (
              <>
                <VolumeX className="w-4 h-4 text-rose-500 animate-pulse" />
                <span className="text-rose-600 dark:text-rose-400 font-semibold">{t.common.stopReading}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-sky-500" />
                <span>{t.common.readAloud}</span>
              </>
            )}
          </button>

          <ChecklistExporter scheme={scheme} />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/schemes/${scheme.id}`}
            className="flex items-center justify-center space-x-1 py-2 px-3 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <span>{t.common.view}</span>
          </Link>
          {assessment?.outcome === "likely_eligible" ? (
            <Link
              href={`/applications/prepare/${scheme.id}`}
              className="flex items-center justify-center space-x-1 py-2 px-3 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-sm shadow-sky-600/20 transition-all"
            >
              <span>{t.eligibility.proceedToApplication}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : assessment?.outcome === "needs_more_information" ? (
            <Link
              href={`/schemes/${scheme.id}`}
              className="flex items-center justify-center space-x-1 py-2 px-3 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-sm shadow-amber-600/20 transition-all"
            >
              <span>{language === "hi" ? "अधूरी जानकारी भरें" : "Answer Missing Info"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <Link
              href={`/schemes/${scheme.id}`}
              className="flex items-center justify-center space-x-1 py-2 px-3 rounded-xl text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white shadow-sm transition-all"
            >
              <span>{language === "hi" ? "शर्तें देखें" : "View Criteria"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
