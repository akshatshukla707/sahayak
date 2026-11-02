"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { SchemeCard } from "@/components/scheme/SchemeCard";
import { Scheme, EligibilityAssessment } from "@/lib/db/models";
import { QuestionDefinition } from "@/lib/questionnaire/adaptiveSelector";
import {
  Search,
  Filter,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Building,
} from "lucide-react";

function SchemeDiscoveryContent() {
  const { t, language } = useI18n();
  const { profile, refreshProfile, isGuest } = useAuth();
  const routeSearchParams = useSearchParams();

  const [schemes, setSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(() =>
    typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("category") || "all" : "all"
  );
  const [selectedJurisdiction, setSelectedJurisdiction] = useState(() =>
    typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("jurisdiction") || "all" : "all"
  );
  const [nextQuestions, setNextQuestions] = useState<QuestionDefinition[]>([]);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);

  useEffect(() => {
    setSelectedCategory(routeSearchParams.get("category") || "all");
    setSelectedJurisdiction(routeSearchParams.get("jurisdiction") || "all");
  }, [routeSearchParams]);

  const fetchSchemesAndAssessment = async () => {
    setLoading(true);
    try {
      const queryProfileId = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("profileId") : null;
       const targetProfileId = isGuest ? null : queryProfileId || profile?.id;

       const url = targetProfileId
         ? `/api/schemes?profileId=${encodeURIComponent(targetProfileId)}`
         : "/api/schemes?publicOnly=true";
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setSchemes(data.schemes || []);
      }

      // Fetch adaptive questions only for authenticated profiles, never for unverified guests
      if (targetProfileId && !isGuest) {
        const assessRes = await fetch("/api/eligibility/assess", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileId: targetProfileId }),
        });
        if (assessRes.ok) {
          const assessData = await assessRes.json();
          setNextQuestions(assessData.nextQuestions || []);
        }
      } else {
        setNextQuestions([]);
      }
    } catch (e) {
      console.error("Failed loading schemes:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemesAndAssessment();
  }, [profile?.id, isGuest]);

  const handleAnswerQuestion = async (factKey: string, value: any, valueType: string = "string") => {
    setSubmittingAnswer(true);
    try {
      const queryProfileId = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("profileId") : null;
       const targetProfileId = isGuest ? null : queryProfileId || profile?.id;
       if (!targetProfileId) return;

      const res = await fetch("/api/citizen/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: targetProfileId,
          factKey,
          value,
          valueType,
          provenance: "citizen_entered",
        }),
      });

      if (res.ok) {
        await refreshProfile();
        await fetchSchemesAndAssessment();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const filteredSchemes = schemes.filter((s) => {
    const matchesSearch =
      s.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nameHi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.stableSchemeKey.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === "all" || s.category === selectedCategory;
    const matchesJurisdiction = selectedJurisdiction === "all" || s.jurisdictionType === selectedJurisdiction;

    return matchesSearch && matchesCategory && matchesJurisdiction;
  });

  return (
    <div className="space-y-8">
      {/* Page Title & Profile Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {t.nav.schemes}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.landing.heroSubtitle}
          </p>
        </div>

        {profile && (
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800 text-xs">
            <span className="text-slate-500">Evaluating Profile:</span>
            <span className="font-bold text-sky-800 dark:text-sky-300">{profile.displayLabel}</span>
          </div>
        )}
      </div>

      {/* Adaptive Questions Card (Feature 1 & 2) */}
      {nextQuestions.length > 0 && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200 dark:border-amber-800/60 shadow-xs space-y-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.questions.adaptiveTitle}
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t.questions.adaptiveSubtitle}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nextQuestions.slice(0, 2).map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-amber-200/70 dark:border-slate-800 text-xs space-y-2.5 shadow-2xs"
              >
                <div className="flex items-start justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white leading-snug">
                    {language === "hi" ? q.textHi : q.textEn}
                  </h4>
                  <span className="text-[10px] font-semibold text-slate-400">
                    Affects: {q.affectsSchemes.join(", ")}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 italic">
                  💡 {t.questions.whyNeeded} {language === "hi" ? q.whyNeededHi : q.whyNeededEn}
                </p>

                {/* Input Controls */}
                {q.type === "boolean" ? (
                  <div className="flex space-x-2 pt-1">
                    <button
                      onClick={() => handleAnswerQuestion(q.factKey, true, "boolean")}
                      disabled={submittingAnswer}
                      className="px-4 py-1.5 rounded-lg font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                    >
                      {t.common.yes}
                    </button>
                    <button
                      onClick={() => handleAnswerQuestion(q.factKey, false, "boolean")}
                      disabled={submittingAnswer}
                      className="px-4 py-1.5 rounded-lg font-bold bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 transition-colors"
                    >
                      {t.common.no}
                    </button>
                  </div>
                ) : q.type === "income_range" || q.type === "select" ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {q.options?.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => handleAnswerQuestion(q.factKey, opt.value, typeof opt.value === "object" ? "range" : "string")}
                        disabled={submittingAnswer}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-950 hover:text-sky-700 dark:hover:text-sky-300 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
                      >
                        {language === "hi" ? opt.labelHi : opt.labelEn}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex space-x-2 pt-1">
                    <input
                      type="number"
                      placeholder="Enter value..."
                      id={`input_${q.factKey}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs w-32"
                    />
                    <button
                      onClick={() => {
                        const input = document.getElementById(`input_${q.factKey}`) as HTMLInputElement;
                        if (input && input.value) {
                          handleAnswerQuestion(q.factKey, Number(input.value), "number");
                        }
                      }}
                      disabled={submittingAnswer}
                      className="px-3 py-1.5 rounded-lg font-bold bg-sky-600 text-white"
                    >
                      {t.common.save}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder={t.common.search}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto min-w-0">
          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
          >
            <option value="all">All Categories</option>
            <option value="agriculture">Agriculture & Farmers</option>
            <option value="housing">Rural Housing</option>
            <option value="health">Healthcare Protection</option>
            <option value="social_welfare">Social Security Pension</option>
            <option value="women_empowerment">Women Financial Empowerment</option>
            <option value="education">Education & Scholarships</option>
            <option value="employment">Employment & Skills</option>
            <option value="rural_development">Rural Development</option>
            <option value="food_and_nutrition">Food & Nutrition</option>
          </select>

          {/* Jurisdiction Dropdown */}
          <select
            value={selectedJurisdiction}
            onChange={(e) => setSelectedJurisdiction(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
          >
            <option value="all">All Jurisdictions</option>
            <option value="central">Central Govt Schemes</option>
            <option value="state">State Schemes (MP)</option>
          </select>
        </div>
      </div>

      {/* Schemes Grid */}
      {loading ? (
        <div className="text-center py-12 text-xs text-slate-500">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-sky-500" />
          <span>Evaluating official scheme criteria...</span>
        </div>
      ) : filteredSchemes.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-500 text-xs">
          No schemes match your selected search filter. Try clearing filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSchemes.map((scheme) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              assessment={isGuest ? null : scheme.assessment}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SchemeDiscoveryPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center py-16 text-xs text-slate-500">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-sky-500" />
        </div>
      }
    >
      <SchemeDiscoveryContent />
    </Suspense>
  );
}
