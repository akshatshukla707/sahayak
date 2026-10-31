"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { SchemeCard } from "@/components/scheme/SchemeCard";
import { QuestionDefinition } from "@/lib/questionnaire/adaptiveSelector";
import {
  Search,
  Filter,
  RefreshCw,
  Sparkles,
  X,
  Compass,
} from "lucide-react";

const CATEGORY_LABELS: Record<string, { en: string; hi: string }> = {
  agriculture: { en: "Agriculture & Farmers", hi: "कृषि एवं किसान कल्याण" },
  women_empowerment: { en: "Women & Child", hi: "महिला एवं बाल विकास" },
  education: { en: "Education & Scholarships", hi: "शिक्षा एवं छात्रवृत्ति" },
  health: { en: "Healthcare & Insurance", hi: "स्वास्थ्य एवं चिकित्सा" },
  housing: { en: "Housing & Shelter", hi: "आवास एवं भू-अधिकार" },
  employment: { en: "Employment & Skill", hi: "रोजगार एवं स्वरोजगार" },
  social_welfare: { en: "Social Security & Pension", hi: "सामाजिक सुरक्षा व पेंशन" },
  food_and_nutrition: { en: "Food & Nutrition", hi: "खाद्य एवं पोषण सहायता" },
  rural_development: { en: "Rural Development", hi: "ग्रामीण विकास" },
};

function SchemeDiscoveryContent() {
  const { t, language } = useI18n();
  const { profile, refreshProfile, isGuest } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [schemes, setSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedJurisdiction, setSelectedJurisdiction] = useState("all");
  const [nextQuestions, setNextQuestions] = useState<QuestionDefinition[]>([]);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);

  // Sync category from URL search parameters dynamically
  useEffect(() => {
    const categoryParam = searchParams.get("category");
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    } else {
      setSelectedCategory("all");
    }
  }, [searchParams]);

  const fetchSchemesAndAssessment = async () => {
    setLoading(true);
    try {
      const queryProfileId = searchParams.get("profileId");
      const targetProfileId = queryProfileId || (isGuest ? null : profile?.id);

      const url = targetProfileId ? `/api/schemes?profileId=${targetProfileId}` : `/api/schemes`;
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
      const queryProfileId = searchParams.get("profileId");
      const targetProfileId = queryProfileId || profile?.id;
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
      searchQuery === "" ||
      s.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nameHi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.stableSchemeKey.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" ||
      s.category === selectedCategory ||
      (selectedCategory === "women_empowerment" && s.category === "women_empowerment") ||
      (selectedCategory === "food_and_nutrition" && (s.category === "food_and_nutrition" || s.category === "social_welfare"));

    const matchesJurisdiction =
      selectedJurisdiction === "all" || s.jurisdictionType === selectedJurisdiction;

    return matchesSearch && matchesCategory && matchesJurisdiction;
  });

  const clearCategoryFilter = () => {
    setSelectedCategory("all");
    router.push("/schemes");
  };

  return (
    <div className="space-y-8">
      {/* Page Title & Profile Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {t.nav.schemes}
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
              {schemes.length}+ Verified
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === "hi"
              ? "केंद्र एवं मध्य प्रदेश सरकार की प्रामाणिक कल्याणकारी योजनाएं।"
              : "Verified Central & State Government Welfare Schemes Catalogue."}
          </p>
        </div>

        {profile && !isGuest && (
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800 text-xs">
            <span className="text-slate-500">Evaluating Profile:</span>
            <span className="font-bold text-sky-800 dark:text-sky-300">{profile.displayLabel}</span>
          </div>
        )}
      </div>

      {/* Adaptive Questions Card */}
      {nextQuestions.length > 0 && !isGuest && (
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
                      className="px-4 py-1.5 rounded-lg font-bold bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 transition-colors"
                    >
                      {t.common.no}
                    </button>
                  </div>
                ) : (
                  <div className="flex space-x-2 pt-1">
                    <input
                      type="number"
                      placeholder="Enter value"
                      id={`input_${q.factKey}`}
                      className="px-3 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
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
      <div className="space-y-3">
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

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
            >
              <option value="all">All Categories (सभी श्रेणियां)</option>
              <option value="agriculture">Agriculture & Farmers (कृषि एवं किसान)</option>
              <option value="women_empowerment">Women & Child (महिला एवं बाल विकास)</option>
              <option value="education">Education & Scholarships (शिक्षा एवं छात्रवृत्ति)</option>
              <option value="health">Healthcare & Insurance (स्वास्थ्य एवं चिकित्सा)</option>
              <option value="housing">Housing & Shelter (आवास एवं भू-अधिकार)</option>
              <option value="employment">Employment & Skill (रोजगार एवं कौशल)</option>
              <option value="social_welfare">Social Security & Pension (सामाजिक सुरक्षा)</option>
              <option value="food_and_nutrition">Food & Nutrition (खाद्य एवं पोषण)</option>
            </select>

            {/* Jurisdiction Dropdown */}
            <select
              value={selectedJurisdiction}
              onChange={(e) => setSelectedJurisdiction(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
            >
              <option value="all">All Jurisdictions (सभी अधिकार क्षेत्र)</option>
              <option value="central">Central Govt Schemes (केंद्र सरकार)</option>
              <option value="state">State Schemes MP (मध्य प्रदेश सरकार)</option>
            </select>
          </div>
        </div>

        {/* Active Filter Pill */}
        {selectedCategory !== "all" && (
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-xs">
            <div className="flex items-center space-x-2">
              <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {language === "hi" ? "चयनित श्रेणी:" : "Filtered Category:"}
              </span>
              <span className="font-bold text-sky-800 dark:text-sky-200">
                {language === "hi"
                  ? CATEGORY_LABELS[selectedCategory]?.hi || selectedCategory
                  : CATEGORY_LABELS[selectedCategory]?.en || selectedCategory}
              </span>
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                ({filteredSchemes.length} {language === "hi" ? "योजनाएं उपलब्ध" : "schemes available"})
              </span>
            </div>
            <button
              onClick={clearCategoryFilter}
              className="text-slate-500 hover:text-rose-600 text-xs font-bold flex items-center space-x-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>{language === "hi" ? "फ़िल्टर हटाएं" : "Clear Filter"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Schemes Grid */}
      {loading ? (
        <div className="text-center py-16 text-xs text-slate-500 space-y-2">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-sky-500" />
          <span>{language === "hi" ? "योजनाएं लोड हो रही हैं..." : "Loading official scheme criteria..."}</span>
        </div>
      ) : filteredSchemes.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-500 text-xs space-y-3">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {language === "hi" ? "कोई योजना नहीं मिली।" : "No schemes match your selected filter."}
          </p>
          <button
            onClick={clearCategoryFilter}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 text-white"
          >
            {language === "hi" ? "सभी योजनाएं देखें" : "View All Schemes"}
          </button>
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
