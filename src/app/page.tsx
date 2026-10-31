"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import {
  Sparkles,
  Compass,
  ShieldCheck,
  Languages,
  CheckCircle2,
  Lock,
  Users,
  ArrowRight,
  BotMessageSquare,
  FileCheck2,
  HelpCircle,
  Clock,
} from "lucide-react";

export default function LandingPage() {
  const { t, language } = useI18n();

  return (
    <div className="space-y-16 py-6 sm:py-10">
      {/* Hero Section */}
      <section className="text-center space-y-6 max-w-4xl mx-auto px-4">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 text-xs font-semibold shadow-xs">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Independent GovTech Citizen Assistant</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          {t.landing.heroTitle}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {t.landing.heroSubtitle}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/schemes"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-sky-600 via-teal-600 to-sky-700 hover:from-sky-500 hover:to-teal-500 text-white shadow-lg shadow-sky-600/25 transition-all flex items-center justify-center space-x-2"
          >
            <Compass className="w-4 h-4" />
            <span>{t.landing.startDiscovery}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/assistant"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center space-x-2 shadow-xs"
          >
            <BotMessageSquare className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>{t.assistant.title}</span>
          </Link>
        </div>

        {/* Key Metrics Pill Bar */}
        <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto text-left">
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
            <span className="text-xl font-extrabold text-sky-600 dark:text-sky-400">5+</span>
            <p className="text-[11px] text-slate-500 font-semibold">{t.landing.schemesCount}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
            <span className="text-xl font-extrabold text-teal-600 dark:text-teal-400">100%</span>
            <p className="text-[11px] text-slate-500 font-semibold">{t.landing.satisfactionRate}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
            <span className="text-xl font-extrabold text-amber-500">HI & EN</span>
            <p className="text-[11px] text-slate-500 font-semibold">{t.landing.languagesSupported}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
            <span className="text-xl font-extrabold text-purple-600 dark:text-purple-400">Voice</span>
            <p className="text-[11px] text-slate-500 font-semibold">STT & TTS Enabled</p>
          </div>
        </div>
      </section>

      {/* How it works Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {t.landing.howItWorksTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            A dignified, transparent journey from scheme discovery to official application.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Step 1 */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-sky-300 dark:hover:border-sky-700 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {t.landing.step1Title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.step1Desc}
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-teal-300 dark:hover:border-teal-700 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {t.landing.step2Title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.step2Desc}
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-amber-300 dark:hover:border-amber-700 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {t.landing.step3Title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.step3Desc}
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-purple-300 dark:hover:border-purple-700 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
              4
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {t.landing.step4Title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.landing.step4Desc}
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Invariants Section */}
      <section className="p-8 rounded-3xl bg-gradient-to-br from-slate-100 to-sky-50 dark:from-[#0B111E] dark:to-navy-950 border border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {t.landing.trustBadgeTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left pt-2">
            <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">{t.landing.trust1}</span>
                <span className="text-slate-500">No banking credentials, passwords, or OTPs are requested or saved.</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">{t.landing.trust2}</span>
                <span className="text-slate-500">OCR text is an unverified draft until you confirm every field.</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">{t.landing.trust3}</span>
                <span className="text-slate-500">Each household member requires individual consent and separate facts.</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">{t.landing.trust4}</span>
                <span className="text-slate-500">One-click cleanup ensures shared kiosk users leave no private traces.</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
