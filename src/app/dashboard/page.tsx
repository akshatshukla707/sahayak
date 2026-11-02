"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { EligibilityBadge } from "@/components/scheme/EligibilityBadge";
import {
  Compass,
  FileText,
  FolderLock,
  BotMessageSquare,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  Bell,
  ArrowRight,
  Shield,
  Clock,
  Sparkles,
} from "lucide-react";

export default function CitizenDashboardPage() {
  const { t, language } = useI18n();
  const { profile, user, isGuest } = useAuth();

  const [schemes, setSchemes] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        if (!isGuest && !profile?.id) {
          setLoading(false);
          return;
        }
        const schemeUrl = isGuest
          ? "/api/schemes?publicOnly=true"
          : `/api/schemes?profileId=${encodeURIComponent(profile!.id)}`;
        const [schemesRes, appsRes, docsRes] = await Promise.all([
          fetch(schemeUrl),
          isGuest ? Promise.resolve(null) : fetch(`/api/applications?profileId=${encodeURIComponent(profile!.id)}`),
          isGuest ? Promise.resolve(null) : fetch(`/api/documents?profileId=${encodeURIComponent(profile!.id)}`),
        ]);

        if (schemesRes.ok) {
          const s = await schemesRes.json();
          setSchemes(s.schemes || []);
        }
        if (appsRes?.ok) {
          const a = await appsRes.json();
          setApplications(a.applications || []);
        }
        if (docsRes?.ok) {
          const d = await docsRes.json();
          setDocuments(d.documents || []);
        }
      } catch (e) {
        console.error("Dashboard error:", e);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [profile?.id, isGuest]);

  const eligibleCount = schemes.filter((s) => s.assessment?.outcome === "likely_eligible").length;
  const needInfoCount = schemes.filter((s) => s.assessment?.outcome === "needs_more_information").length;

  if (isGuest) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center">
          <Compass className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Explore before you personalize</h1>
        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Guest sessions can browse public schemes and ask questions. Sign in with a citizen profile to see your private dashboard, documents, and preliminary assessments.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/login" className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-bold">{language==='hi'?'साइन इन करें':'Sign in'}</Link>
          <Link href="/schemes" className="px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold">Explore schemes</Link>
          <Link href="/assistant" className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200">Ask the assistant</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-sky-600 via-teal-600 to-sky-700 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs uppercase tracking-wider font-bold text-sky-200">
              Citizen Portal / नागरिक पोर्टल
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {language === "hi" ? `नमस्ते, ${user?.name || "नागरिक"}` : `Namaste, ${user?.name || "Citizen"}`}
            </h1>
            <p className="text-xs text-sky-100 max-w-xl">
              {language === "hi"
                ? "आपके प्रोफ़ाइल के अनुसार सरकारी योजनाओं की पात्रता जांच और आवेदन स्थिति यहाँ उपलब्ध है।"
                : "Your personalized government scheme eligibility and live application progress are organized here."}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              href="/schemes"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-white text-sky-700 hover:bg-sky-50 shadow-sm transition-all"
            >
              {t.nav.schemes}
            </Link>
            <Link
              href="/assistant"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-900/60 hover:bg-sky-900 text-white border border-sky-400/40 transition-all"
            >
              {t.nav.assistant}
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Total Schemes Evaluated</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {schemes.length}
            </span>
            <span className="text-[11px] text-teal-600 font-bold">100% Rules Verified</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-semibold">{t.eligibility.likelyEligible}</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {eligibleCount}
            </span>
            <span className="text-[11px] text-slate-400">Ready to prepare</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-semibold">{t.eligibility.needsMoreInfo}</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-amber-500">
              {needInfoCount}
            </span>
            <span className="text-[11px] text-slate-400">Clarification required</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Active Applications</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-sky-600 dark:text-sky-400">
              {applications.length}
            </span>
            <span className="text-[11px] text-slate-400">Under Tracking</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recommended Schemes */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-sky-500" />
              <span>Recommended Schemes For You</span>
            </h2>
            <Link
              href="/schemes"
              className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center space-x-1"
            >
              <span>{t.common.all} Schemes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {schemes.slice(0, 3).map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-sky-300 dark:hover:border-sky-700 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {s.category}
                    </span>
                    <EligibilityBadge outcome={s.assessment?.outcome} />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {language === "hi" ? s.nameHi : s.nameEn}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {language === "hi" ? s.benefitSummaryHi : s.benefitSummaryEn}
                  </p>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <Link
                    href={`/schemes/${s.id}`}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    Details
                  </Link>
                  <Link
                    href={`/applications/prepare/${s.id}`}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-xs transition-all"
                  >
                    Apply
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Applications & Vault Reminders */}
        <div className="space-y-6">
          {/* Active Applications */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <ClipboardList className="w-4 h-4 text-teal-500" />
                <span>Recent Applications</span>
              </h3>
              <Link href="/applications" className="text-xs text-sky-600 hover:underline">
                View All
              </Link>
            </div>

            {applications.length === 0 ? (
              <p className="text-xs text-slate-400">No applications started yet.</p>
            ) : (
              applications.map((app) => (
                <div
                  key={app.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-navy-900/40 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {language === "hi" ? app.schemeNameHi : app.schemeNameEn}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 font-mono text-[10px] font-bold">
                      {app.currentStage.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Ref: {app.referenceNumber}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                    <span>Source: {app.currentStatusSource}</span>
                    <Link
                      href="/applications"
                      className="text-sky-600 dark:text-sky-400 font-semibold hover:underline"
                    >
                      Track &gt;
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Document Vault Summary */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <FolderLock className="w-4 h-4 text-amber-500" />
                <span>Document Vault</span>
              </h3>
              <Link href="/documents" className="text-xs text-sky-600 hover:underline">
                Manage ({documents.length})
              </Link>
            </div>

            <div className="space-y-2 text-xs">
              {documents.slice(0, 2).map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-navy-900/40 border border-slate-200 dark:border-slate-800"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate max-w-[170px]">
                      {doc.originalFilename}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold">
                      Citizen-Confirmed
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {(doc.sizeBytes / 1024).toFixed(0)} KB
                  </span>
                </div>
              ))}

              <Link
                href="/documents"
                className="block text-center py-2 text-xs font-bold text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50 rounded-xl border border-dashed border-sky-300 dark:border-sky-800 transition-colors"
              >
                + Upload New Supporting Document
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
