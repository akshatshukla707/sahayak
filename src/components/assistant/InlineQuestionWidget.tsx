"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronRight, Minus } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type WidgetQuestion = {
  id: string;
  type: "radio" | "yes_no" | "range" | "number";
  labelEn: string;
  labelHi: string;
  options?: { valueEn: string; valueHi: string; value: string | number }[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string; // e.g. "years", "acres", "₹"
};

export interface InlineQuestionWidgetProps {
  questions: WidgetQuestion[];
  language: "en" | "hi";
  onSubmit: (answers: Record<string, string | number | boolean>) => void;
  onSkip?: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function InlineQuestionWidget({
  questions,
  language,
  onSubmit,
  onSkip,
}: InlineQuestionWidgetProps) {
  const [answers, setAnswers] = useState<Record<string, string | number | boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const setValue = (id: string, value: string | number | boolean) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  const handleSubmit = () => {
    if (!allAnswered) return;
    setSubmitted(true);
    onSubmit(answers);
  };

  if (submitted) {
    return (
      <div className="mt-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span className="font-semibold">
          {language === "hi" ? "आपका उत्तर दर्ज किया गया।" : "Answers recorded. Updating your eligibility assessment..."}
        </span>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-3 p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
      <p className="text-[11px] font-bold text-sky-700 dark:text-sky-300 uppercase tracking-wide">
        {language === "hi" ? "📋 कुछ प्रश्न — बेहतर पात्रता जाँच के लिए" : "📋 Quick Questions — Improve Your Eligibility Assessment"}
      </p>

      {questions.map((q) => {
        const label = language === "hi" ? q.labelHi : q.labelEn;

        return (
          <div key={q.id} className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{label}</p>

            {/* Yes / No */}
            {q.type === "yes_no" && (
              <div className="flex gap-2">
                {["yes", "no"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setValue(q.id, opt === "yes")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      answers[q.id] === (opt === "yes")
                        ? "bg-sky-600 text-white border-sky-600"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400"
                    }`}
                  >
                    {opt === "yes"
                      ? language === "hi" ? "हाँ" : "Yes"
                      : language === "hi" ? "नहीं" : "No"}
                  </button>
                ))}
                <button
                  onClick={() => setValue(q.id, "unknown")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    answers[q.id] === "unknown"
                      ? "bg-slate-500 text-white border-slate-500"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-400"
                  }`}
                >
                  <Minus className="w-3 h-3 inline" /> {language === "hi" ? "पता नहीं" : "Don't know"}
                </button>
              </div>
            )}

            {/* Radio options */}
            {q.type === "radio" && q.options && (
              <div className="flex flex-wrap gap-1.5">
                {q.options.map((opt) => (
                  <button
                    key={String(opt.value)}
                    onClick={() => setValue(q.id, opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      answers[q.id] === opt.value
                        ? "bg-sky-600 text-white border-sky-600"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400"
                    }`}
                  >
                    {language === "hi" ? opt.valueHi : opt.valueEn}
                  </button>
                ))}
              </div>
            )}

            {/* Range slider */}
            {q.type === "range" && (
              <div className="space-y-1">
                <input
                  type="range"
                  min={q.min ?? 0}
                  max={q.max ?? 100}
                  step={q.step ?? 1}
                  value={answers[q.id] !== undefined ? Number(answers[q.id]) : (q.min ?? 0)}
                  onChange={(e) => setValue(q.id, Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>{q.min ?? 0} {q.unit}</span>
                  <span className="font-bold text-sky-600 dark:text-sky-400">
                    {answers[q.id] !== undefined ? `${answers[q.id]} ${q.unit ?? ""}` : `Select a value`}
                  </span>
                  <span>{q.max ?? 100} {q.unit}</span>
                </div>
              </div>
            )}

            {/* Number input */}
            {q.type === "number" && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={q.min}
                  max={q.max}
                  step={q.step ?? 1}
                  value={answers[q.id] !== undefined ? String(answers[q.id]) : ""}
                  onChange={(e) => setValue(q.id, Number(e.target.value))}
                  placeholder={`Enter ${q.unit ?? "value"}`}
                  className="w-32 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                {q.unit && <span className="text-xs text-slate-500">{q.unit}</span>}
              </div>
            )}
          </div>
        );
      })}

      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={handleSubmit}
          disabled={!allAnswered}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
        >
          {language === "hi" ? "उत्तर दें" : "Submit Answers"}
          <ChevronRight className="w-3 h-3" />
        </button>
        {onSkip && (
          <button
            onClick={onSkip}
            className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline"
          >
            {language === "hi" ? "छोड़ें" : "Skip"}
          </button>
        )}
      </div>
    </div>
  );
}
