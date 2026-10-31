"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  const { language } = useI18n();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-sky-100 dark:bg-sky-950 flex items-center justify-center text-sky-600 dark:text-sky-400">
        <Compass className="w-8 h-8 animate-spin-slow" />
      </div>

      <div className="space-y-2 max-w-md">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          404 - {language === "hi" ? "पृष्ठ नहीं मिला" : "Page Not Found"}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {language === "hi"
            ? "क्षमा करें, जिस पृष्ठ की आप खोज कर रहे हैं वह मौजूद नहीं है या स्थानांतरित कर दिया गया है।"
            : "The page you are looking for does not exist or has been moved to another location."}
        </p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center pt-2">
        <Link
          href="/"
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-md transition-all"
        >
          <Home className="w-4 h-4" />
          <span>{language === "hi" ? "मुख्य पृष्ठ पर जाएं" : "Return to Home"}</span>
        </Link>
        <Link
          href="/schemes"
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-all"
        >
          <Compass className="w-4 h-4" />
          <span>{language === "hi" ? "योजनाएं खोजें" : "Explore Schemes"}</span>
        </Link>
      </div>
    </div>
  );
}
