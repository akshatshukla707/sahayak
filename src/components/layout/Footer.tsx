"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { ShieldCheck, Lock, ExternalLink, Heart } from "lucide-react";

export function Footer() {
  const { t, language } = useI18n();

  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#070B13] text-slate-600 dark:text-slate-400 text-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Col 1: Brand & Independent GovTech Notice */}
          <div className="space-y-2 md:col-span-2">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-base text-slate-900 dark:text-slate-100">
                SAHAYAK
              </span>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                Citizen Assistance Prototype
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
              {t.tagline}. Built with an explainable deterministic rules engine, privacy-first document vault, and grounded multilingual assistance.
            </p>
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-[11px] text-amber-800 dark:text-amber-300">
              <p className="font-semibold mb-0.5">Disclaimer / अस्वीकरण:</p>
              <p>
                {language === "hi"
                  ? "सहायक (SAHAYAK) एक स्वतंत्र नागरिक सहायता मंच है, कोई आधिकारिक सरकारी प्राधिकरण नहीं। अंतिम पात्रता और लाभ स्वीकृति संबंधित सरकारी विभागों के सत्यापन पर निर्भर है।"
                  : "SAHAYAK is an independent citizen-assistance platform, not an official government portal or authority. Final eligibility and benefit disbursement are determined exclusively by official government verification."}
              </p>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-900 dark:text-slate-200 uppercase tracking-wider text-[11px]">
              {language === "hi" ? "त्वरित लिंक" : "Quick Links"}
            </h4>
            <ul className="space-y-1.5">
              <li>
                <Link href="/schemes" className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.nav.schemes}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.nav.dashboard}
                </Link>
              </li>
              <li>
                <Link href="/documents" className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.nav.documents}
                </Link>
              </li>
              <li>
                <Link href="/assistant" className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {t.nav.assistant}
                </Link>
              </li>
              <li>
                 <Link href="/staff" className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                   {language === 'hi' ? 'कर्मचारी प्रवेश' : 'Staff sign-in'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Trust & Privacy */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-900 dark:text-slate-200 uppercase tracking-wider text-[11px]">
              {language === "hi" ? "सुरक्षा एवं गोपनीयता" : "Trust & Security"}
            </h4>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>{language==='hi'?'सरकारी पासवर्ड या OTP न दें':'No government passwords or OTPs'}</span>
              </div>
              <div className="flex items-center space-x-1.5 text-sky-600 dark:text-sky-400">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Citizen-Verified Field Mapping</span>
              </div>
              <div className="flex items-center space-x-1.5 text-teal-600 dark:text-teal-400">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{language === 'hi' ? 'निजी दस्तावेज़ों के लिए डेमो संग्रह' : 'Demo document storage'}</span>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/profile"
                className="inline-flex items-center space-x-1 text-sky-600 dark:text-sky-400 hover:underline font-semibold"
              >
                <span>{t.privacy.title}</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-slate-500 gap-2">
          <p>© 2026 SAHAYAK GovTech. All official scheme logos & trademarks belong to their respective Government Ministries.</p>
          <p className="flex items-center space-x-1">
            <span>Built for Digital Inclusion</span>
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500 inline" />
            <span>in India</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
