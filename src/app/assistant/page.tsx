"use client";

import React from "react";
import { useI18n } from "@/lib/i18n";
import { ChatInterface } from "@/components/assistant/ChatInterface";
import { BotMessageSquare, ShieldCheck, Sparkles } from "lucide-react";

export default function AssistantPage() {
  const { t, language } = useI18n();

  return (
    <div className="space-y-6 max-w-[1000px] min-w-0 mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <BotMessageSquare className="w-6 h-6 text-teal-500" />
            <span>{t.assistant.title}</span>
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400">
            {t.assistant.subtitle}
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-teal-700 dark:text-teal-300 font-semibold bg-teal-50 dark:bg-teal-950/60 px-3 py-1.5 rounded-xl border border-teal-200 dark:border-teal-800">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
           <span>{language === "hi" ? "आधिकारिक स्रोतों के लिंक" : "Official source links"}</span>
        </div>
      </div>

      {/* Main Chat Interface */}
      <ChatInterface />
    </div>
  );
}
