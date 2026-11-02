"use client";

import React, { useState } from "react";
import { ApplicationRecord, ApplicationStage, StatusSource } from "@/lib/db/models";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import {
  CheckCircle2,
  Clock,
  FileCheck,
  Send,
  Building,
  User,
  PlusCircle,
  ExternalLink,
} from "lucide-react";

interface TimelineViewProps {
  application: ApplicationRecord;
  onEventAdded: () => void;
}

const allStages: { stage: ApplicationStage; labelEn: string; labelHi: string }[] = [
  { stage: "profile_completed", labelEn: "Profile Completed", labelHi: "प्रोफ़ाइल पूर्ण" },
  { stage: "documents_prepared", labelEn: "Documents Prepared", labelHi: "दस्तावेज़ तैयार" },
  { stage: "application_drafted", labelEn: "Application Drafted", labelHi: "ड्राफ़्ट तैयार" },
  { stage: "citizen_verified", labelEn: "Citizen Verified", labelHi: "नागरिक सत्यापित" },
  { stage: "submitted", labelEn: "Submitted to Portal", labelHi: "पोर्टल पर जमा" },
  { stage: "under_review", labelEn: "Under Official Review", labelHi: "विभागीय समीक्षाधीन" },
  { stage: "approved", labelEn: "Approved / Sanctioned", labelHi: "स्वीकृत / स्वीकृत आदेश" },
];

export function TimelineView({ application, onEventAdded }: TimelineViewProps) {
  const { t, language } = useI18n();
  const { profile } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStage, setNewStage] = useState<ApplicationStage>("under_review");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [statusSource, setStatusSource] = useState<StatusSource>("citizen_reported");
  const [submitting, setSubmitting] = useState(false);

  const currentStageIndex = allStages.findIndex((s) => s.stage === application.currentStage);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/applications/${application.id}/timeline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profileId: profile?.id,
          stage: newStage,
          titleEn: title,
          titleHi: title,
          noteEn: note,
          noteHi: note,
          statusSource,
        }),
      });

      if (res.ok) {
        setTitle("");
        setNote("");
        setShowAddModal(false);
        onEventAdded();
      } else {
        alert("Failed to add timeline event");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const getSourceBadge = (source: StatusSource) => {
    switch (source) {
      case "official_api":
        return <span className="text-emerald-700 dark:text-emerald-300 font-bold">Official API</span>;
      case "official_portal_checked_by_user":
        return <span className="text-sky-700 dark:text-sky-300 font-bold">Checked by Citizen on Portal</span>;
      case "staff_assisted":
        return <span className="text-teal-700 dark:text-teal-300 font-bold">Assisted Service / CSC</span>;
      default:
        return <span className="text-amber-700 dark:text-amber-300 font-bold">Citizen-Reported</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Visual Step Tracker Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
          {t.tracking.timeline}
        </h4>
        <div className="flex items-center justify-between overflow-x-auto pb-2 gap-2">
          {allStages.map((stg, i) => {
            const isCompleted = i <= currentStageIndex;
            const isCurrent = i === currentStageIndex;
            return (
              <div key={stg.stage} className="flex flex-col items-center min-w-[90px] text-center space-y-1.5">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isCurrent
                      ? "bg-sky-600 text-white ring-4 ring-sky-100 dark:ring-sky-950 shadow-sm"
                      : isCompleted
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </div>
                <span
                  className={`text-[10px] leading-tight ${
                    isCurrent
                      ? "font-bold text-sky-600 dark:text-sky-400"
                      : isCompleted
                      ? "font-semibold text-slate-800 dark:text-slate-200"
                      : "text-slate-400"
                  }`}
                >
                  {language === "hi" ? stg.labelHi : stg.labelEn}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Events Stream */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Detailed Journey Logs ({application.timeline.length} events)
          </h4>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.tracking.addEvent}</span>
          </button>
        </div>

        <div className="space-y-3">
          {application.timeline.map((event, index) => (
            <div
              key={event.id || index}
              className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-xs space-y-1.5 shadow-2xs"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {language === "hi" ? event.titleHi : event.titleEn}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {new Date(event.eventAt).toLocaleString("en-IN")}
                </span>
              </div>

              <p className="text-slate-600 dark:text-slate-300">
                {language === "hi" ? event.noteHi : event.noteEn}
              </p>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center space-x-1.5">
                  <span>Source:</span>
                  {getSourceBadge(event.statusSource)}
                </div>
                <span>Logged by: {event.recordedBy}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.tracking.addEvent}
            </h3>

            <form onSubmit={handleAddEvent} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Target Stage</label>
                <select
                  value={newStage}
                  onChange={(e) => setNewStage(e.target.value as ApplicationStage)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  {allStages.map((s) => (
                    <option key={s.stage} value={s.stage}>
                      {language === "hi" ? s.labelHi : s.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Patwari field inspection completed"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Detailed Note</label>
                <textarea
                  placeholder="Official observations, remarks or next steps..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 h-20"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">{t.tracking.statusSource}</label>
                <select
                  value={statusSource}
                  onChange={(e) => setStatusSource(e.target.value as StatusSource)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="citizen_reported">{t.tracking.sourceCitizenReported}</option>
                  <option value="official_portal_checked_by_user">{t.tracking.sourcePortalChecked}</option>
                  <option value="staff_assisted">{t.tracking.sourceStaffAssisted}</option>
                  <option value="official_api">{t.tracking.sourceOfficialApi}</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg font-bold bg-sky-600 text-white"
                >
                  {submitting ? t.common.loading : t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
