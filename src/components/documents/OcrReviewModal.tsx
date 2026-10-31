"use client";

import React, { useState } from "react";
import { DocumentRecord } from "@/lib/db/models";
import { useI18n } from "@/lib/i18n";
import { ShieldAlert, CheckCircle2, X } from "lucide-react";

interface OcrReviewModalProps {
  document: DocumentRecord;
  profileId: string;
  onClose: () => void;
  onConfirmed: () => void;
}

export function OcrReviewModal({
  document,
  profileId,
  onClose,
  onConfirmed,
}: OcrReviewModalProps) {
  const { t } = useI18n();
  const [formData, setFormData] = useState<Record<string, any>>(document.extractedData || {});
  const [submitting, setSubmitting] = useState(false);

  const handleFieldChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/documents/confirm-ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: document.id,
          profileId,
          confirmedFacts: formData,
        }),
      });

      if (res.ok) {
        onConfirmed();
        onClose();
      } else {
        alert("Failed to confirm OCR facts");
      }
    } catch (e) {
      console.error("Error confirming OCR:", e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-[#0B111E]">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.documents.ocrReviewTitle}
            </h3>
            <p className="text-[11px] text-slate-500 font-mono">
              File: {document.originalFilename}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning Banner */}
        <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-start space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p>{t.documents.ocrReviewWarning}</p>
        </div>

        {/* Extracted Fields Form */}
        <div className="p-4 space-y-3 max-h-[380px] overflow-y-auto text-xs">
          {Object.entries(formData).map(([key, val]) => (
            <div key={key} className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300 capitalize">
                {key.replace(/([A-Z])/g, " $1").replace(/_/g, " ")}:
              </label>
              <input
                type={typeof val === "number" ? "number" : "text"}
                value={val === null || val === undefined ? "" : typeof val === "boolean" ? (val ? "Yes" : "No") : val}
                onChange={(e) => handleFieldChange(key, e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B111E] flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            {t.common.cancel}
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? t.common.loading : t.documents.confirmExtracted}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
