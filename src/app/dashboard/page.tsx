"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const { profile, user, isGuest, loginWithProfile } = useAuth();
  const router = useRouter();

  const [schemes, setSchemes] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Quick Inline Registration state if guest
  const [inlineName, setInlineName] = useState("");
  const [inlinePhone, setInlinePhone] = useState("");
  const [inlineState, setInlineState] = useState("Madhya Pradesh");
  const [inlineOccupation, setInlineOccupation] = useState("farmer");
  const [inlineIncome, setInlineIncome] = useState("95000");
  const [inlineSubmitting, setInlineSubmitting] = useState(false);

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

  const handleQuickRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineName.trim() || !inlinePhone.trim()) return;

    setInlineSubmitting(true);
    try {
      const res = await fetch("/api/citizen/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inlineName.trim(),
          phone: inlinePhone.trim(),
          state: inlineState,
          occupation: inlineOccupation,
          annualIncome: Number(inlineIncome) || 95000,
        }),
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        loginWithProfile(data.user, data.profile);
      }
    } catch (err) {
      console.error("Quick registration failed:", err);
    } finally {
      setInlineSubmitting(false);
    }
  };

  const eligibleCount = schemes.filter((s) => s.assessment?.outcome === "likely_eligible").length;
  const needInfoCount = schemes.filter((s) => s.assessment?.outcome === "needs_more_information").length;

  // Render Guest / Unregistered State
  if (isGuest || !profile) {
    return (
      <div className="space-y-8 py-6">
        {/* Guest Hero Notice */}
        <div className="p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 text-white shadow-xl border border-sky-800/50 space-y-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-bold border border-sky-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === "hi" ? "व्यक्तिगत नागरिक डैशबोर्ड" : "Personalized Citizen Dashboard"}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {language === "hi" ? "अपनी प्रोफ़ाइल बनाएं या साइन इन करें" : "Create Your Profile to View Matched Schemes"}
            </h1>
            <p className="text-xs sm:text-sm text-sky-200/80 leading-relaxed">
              {language === "hi"
                ? "आप वर्तमान में अतिथि सत्र में हैं। अपनी व्यक्तिगत पात्रता, आवेदन स्थिति और दस्तावेज़ देखने के लिए कृपया अपनी प्रोफ़ाइल पंजीकृत करें। आपका डेटा पूरी तरह निजी रहता है।"
                : "You are currently in guest mode. Register your basic demographic facts once to get 100% deterministic eligibility evaluations and track your welfare applications."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/login"
              className="px-6 py-3 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-400 hover:to-teal-400 text-white shadow-md shadow-sky-500/25 transition-all flex items-center space-x-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>{language === "hi" ? "पूरी प्रोफ़ाइल बनाएं →" : "Complete Profile Registration →"}</span>
            </Link>

            <Link
              href="/schemes"
              className="px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all flex items-center space-x-2"
            >
              <Compass className="w-4 h-4" />
              <span>{language === "hi" ? "सार्वजनिक योजनाएं देखें" : "Browse Public Schemes"}</span>
            </Link>
          </div>
        </div>

        {/* Quick Inline Setup Box */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <UserCheck className="w-5 h-5 text-teal-600" />
              <span>{language === "hi" ? "त्वरित प्रोफ़ाइल निर्माण (10 सेकंड)" : "Instant 10-Second Profile Setup"}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === "hi"
                ? "बुनियादी जानकारी दर्ज करें और तुरंत अपनी वास्तविक पात्रता देखें।"
                : "Enter basic facts to immediately generate your personalized eligibility dashboard."}
            </p>
          </div>

          <form onSubmit={handleQuickRegister} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {language === "hi" ? "आपका पूरा नाम" : "Your Full Name"}
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Sharma"
                value={inlineName}
                onChange={(e) => setInlineName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {language === "hi" ? "मोबाइल नंबर" : "Mobile Number"}
              </label>
              <input
                type="tel"
                required
                placeholder="9876543210"
                value={inlinePhone}
                onChange={(e) => setInlinePhone(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {language === "hi" ? "राज्य" : "State"}
              </label>
              <select
                value={inlineState}
                onChange={(e) => setInlineState(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="Madhya Pradesh">Madhya Pradesh (मध्य प्रदेश)</option>
                <option value="Uttar Pradesh">Uttar Pradesh (उत्तर प्रदेश)</option>
                <option value="Rajasthan">Rajasthan (राजस्थान)</option>
                <option value="Bihar">Bihar (बिहार)</option>
                <option value="Maharashtra">Maharashtra (महाराष्ट्र)</option>
                <option value="Gujarat">Gujarat (गुजरात)</option>
                <option value="Other">Other State / UT</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {language === "hi" ? "व्यवसाय" : "Occupation"}
              </label>
              <select
                value={inlineOccupation}
                onChange={(e) => setInlineOccupation(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="farmer">Farmer / Cultivator (किसान)</option>
                <option value="student">Student / Youth (विद्यार्थी)</option>
                <option value="homemaker">Homemaker (महिला गृहिणी)</option>
                <option value="daily_wage_worker">Daily Worker (श्रमिक)</option>
                <option value="self_employed">Small Business (व्यवसायी)</option>
                <option value="senior_citizen">Senior Citizen (वरिष्ठ)</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 pt-2 flex justify-end">
              <button
                type="submit"
                disabled={inlineSubmitting}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-xs transition-all flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{inlineSubmitting ? "Creating..." : "Set Up & Load My Real Schemes →"}</span>
              </button>
            </div>
          </form>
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
