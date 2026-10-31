"use client";

import React from "react";
import { useI18n, Language } from "@/lib/i18n";
import { Languages } from "lucide-react";

export function LanguageToggle() {
  const { language, setLanguage } = useI18n();

  return (
    <div className="flex items-center space-x-1 bg-slate-200/70 dark:bg-slate-800/80 p-1 rounded-lg border border-slate-300/50 dark:border-slate-700/50">
      <Languages className="w-4 h-4 ml-1 text-slate-500 dark:text-slate-400" />
      <button
        onClick={() => setLanguage("en")}
        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
          language === "en"
            ? "bg-white dark:bg-navy-800 text-sky-600 dark:text-sky-400 shadow-sm"
            : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
        }`}
        aria-label="Switch to English"
      >
        English
      </button>
      <button
        onClick={() => setLanguage("hi")}
        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
          language === "hi"
            ? "bg-white dark:bg-navy-800 text-sky-600 dark:text-sky-400 shadow-sm"
            : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
        }`}
        aria-label="हिंदी में बदलें"
      >
        हिंदी
      </button>
    </div>
  );
}
