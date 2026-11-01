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
  UserCheck,
  Building2,
  Wheat,
} from "lucide-react";

export default function CitizenDashboardPage() {
  const { t, language } = useI18n();
  const { profile, user, isGuest } = useAuth();

  const [schemes, setSchemes] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      // If guest or no authenticated profile, DO NOT load demo data
      if (isGuest || !profile?.id) {
        setSchemes([]);
        setApplications([]);
        setDocuments([]);
        return;
      }

      setLoading(true);
      try {
        const [schemesRes, appsRes, docsRes] = await Promise.all([
          fetch(`/api/schemes?profileId=${profile.id}`),
          fetch(`/api/applications?profileId=${profile.id}`),
          fetch(`/api/documents?profileId=${profile.id}`),
        ]);

        if (schemesRes.ok) {
          const s = await schemesRes.json();
          setSchemes(s.schemes || []);
        }
        if (appsRes.ok) {
          const a = await appsRes.json();
          setApplications(a.applications || []);
        }
        if (docsRes.ok) {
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

  // Render Guest / Unregistered State
  if (isGuest || !profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center py-12">
        <div className="max-w-lg w-full mx-auto text-center space-y-8">
          {/* Lock Icon */}
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full bg-sky-100 dark:bg-sky-950/60 flex items-center justify-center">
              <Shield className="w-10 h-10 text-sky-600 dark:text-sky-400" />
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {language === "hi" ? "डैशबोर्ड देखने के लिए साइन इन करें" : "Sign In to View Your Dashboard"}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
              {language === "hi"
                ? "अपनी व्यक्तिगत पात्रता, आवेदन स्थिति और दस्तावेज़ देखने के लिए कृपया अपना खाता बनाएं या साइन इन करें।"
                : "Create an account or sign in to see your personalized scheme eligibility, application status, and document vault."}
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-400 hover:to-teal-400 text-white shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center space-x-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>{language === "hi" ? "अभी पंजीकरण करें" : "Register Now"}</span>
            </Link>

            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm transition-all flex items-center justify-center space-x-2"
            >
              <ArrowRight className="w-4 h-4" />
              <span>{language === "hi" ? "साइन इन करें" : "Sign In"}</span>
            </Link>
          </div>

          {/* Browse schemes link */}
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {language === "hi" ? "खाते के बिना " : "Without an account, "}
            <Link href="/schemes" className="text-sky-600 dark:text-sky-400 underline underline-offset-2 hover:text-sky-500">
              {language === "hi" ? "सार्वजनिक योजनाएं देखें" : "browse public schemes"}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // Render Authenticated Citizen Dashboard
  const citizenState = profile?.facts?.state?.value || "India";
  const citizenOccupation = profile?.facts?.occupation?.value || "Citizen";

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-sky-600 via-teal-600 to-sky-700 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase tracking-wider font-bold bg-white/20 px-2 py-0.5 rounded-full text-white">
                Verified Profile / सत्यापित प्रोफ़ाइल
              </span>
              <span className="text-xs text-sky-200">
                📍 {citizenState} • {citizenOccupation}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {language === "hi" ? `नमस्ते, ${user?.name || "नागरिक"}` : `Namaste, ${user?.name || "Citizen"}`}
            </h1>
            <p className="text-xs text-sky-100 max-w-xl">
              {language === "hi"
                ? `आपके प्रोफ़ाइल (${profile.displayLabel}) के अनुसार सरकारी योजनाओं की पात्रता जांच और आवेदन स्थिति यहाँ उपलब्ध है।`
                : `Deterministic scheme eligibility and live application progress organized for ${profile.displayLabel}.`}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              href="/schemes"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-white text-sky-700 hover:bg-sky-50 shadow-xs transition-all"
            >
              {language === "hi" ? "योजनाएं खोजें" : "Explore Schemes"}
            </Link>
            <Link
              href="/assistant"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-800/80 hover:bg-sky-900 text-white border border-sky-400/30 transition-all"
            >
              {t.nav.assistant}
            </Link>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Total Assessed */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
          <span className="text-xs font-medium text-slate-500">
            {language === "hi" ? "कुल योजनाएं मूल्यांकित" : "Total Schemes Assessed"}
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {schemes.length}
            </span>
            <span className="text-xs font-bold text-teal-600">
              100% Rules Verified
            </span>
          </div>
        </div>

        {/* Likely Eligible */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
          <span className="text-xs font-medium text-slate-500">
            {language === "hi" ? "संभावित पात्र" : "Likely Eligible"}
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {eligibleCount}
            </span>
            <span className="text-xs font-semibold text-slate-400">
              Ready to prepare
            </span>
          </div>
        </div>

        {/* Clarification Needed */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
          <span className="text-xs font-medium text-slate-500">
            {language === "hi" ? "अतिरिक्त जानकारी आवश्यक" : "More Information Needed"}
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-amber-500">
              {needInfoCount}
            </span>
            <span className="text-xs font-semibold text-slate-400">
              Clarification required
            </span>
          </div>
        </div>

        {/* Active Applications */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
          <span className="text-xs font-medium text-slate-500">
            {language === "hi" ? "सक्रिय आवेदन" : "Active Applications"}
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-sky-600 dark:text-sky-400">
              {applications.length}
            </span>
            <span className="text-xs font-semibold text-slate-400">
              Under Tracking
            </span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Recommended Schemes matching this Citizen */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Recommended Schemes For You</span>
            </h2>
            <Link
              href="/schemes"
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline flex items-center space-x-1"
            >
              <span>All Schemes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {schemes.slice(0, 5).map((scheme) => (
              <div
                key={scheme.id}
                className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-sky-300 dark:hover:border-sky-800 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {scheme.category.replace("_", " ")}
                    </span>
                    {scheme.assessment && (
                      <EligibilityBadge outcome={scheme.assessment.outcome} />
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {language === "hi" ? scheme.nameHi : scheme.nameEn}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                    {language === "hi" ? scheme.benefitSummaryHi : scheme.benefitSummaryEn}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-end space-x-2">
                  <Link
                    href={`/schemes/${scheme.id}`}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    Details
                  </Link>
                  <Link
                    href={`/applications/new?schemeId=${scheme.id}`}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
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
              <p className="text-xs text-slate-400 py-4 text-center">
                No active applications yet. Select an eligible scheme to prepare an application.
              </p>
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
              {documents.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  No documents uploaded yet.
                </p>
              ) : (
                documents.slice(0, 3).map((doc) => (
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
                ))
              )}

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
