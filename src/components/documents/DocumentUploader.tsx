"use client";

import React, { useState } from "react";
import { DocumentType } from "@/lib/db/models";
import { useI18n } from "@/lib/i18n";
import { UploadCloud, FileText, CheckCircle, Shield } from "lucide-react";

interface DocumentUploaderProps {
  profileId: string;
  onUploaded: () => void;
}

export function DocumentUploader({ profileId, onUploaded }: DocumentUploaderProps) {
  const { t } = useI18n();
  const [docType, setDocType] = useState<DocumentType>("land_record");
  const [filename, setFilename] = useState("");
  const [uploading, setUploading] = useState(false);

  const documentOptions: { type: DocumentType; label: string }[] = [
    { type: "land_record", label: t.documents.landRecord },
    { type: "bank_passbook", label: t.documents.bankPassbook },
    { type: "income_certificate", label: t.documents.incomeCert },
    { type: "aadhaar_card", label: t.documents.aadhaarNotice },
    { type: "domicile_certificate", label: t.documents.domicileCert },
    { type: "caste_certificate", label: t.documents.casteCert },
    { type: "disability_certificate", label: t.documents.disabilityCert },
  ];

  const handleSimulateUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!filename.trim()) {
      alert("Please enter a sample document filename to upload.");
      return;
    }

    setUploading(true);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId,
          documentType: docType,
          filename: filename.endsWith(".pdf") || filename.endsWith(".jpg") ? filename : `${filename}.pdf`,
          sizeBytes: Math.floor(180000 + Math.random() * 250000),
          mimeType: filename.endsWith(".jpg") ? "image/jpeg" : "application/pdf",
        }),
      });

      if (res.ok) {
        setFilename("");
        onUploaded();
      } else {
        alert("Upload failed");
      }
    } catch (e) {
      console.error("Upload error:", e);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center space-x-2">
        <UploadCloud className="w-5 h-5 text-sky-600 dark:text-sky-400" />
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {t.documents.uploadNew}
        </h3>
      </div>

      <form onSubmit={handleSimulateUpload} className="space-y-3 text-xs">
        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            {t.documents.docType}
          </label>
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value as DocumentType)}
            className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {documentOptions.map((opt) => (
              <option key={opt.type} value={opt.type}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Document File Name / Sample
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="e.g. Khasra_Khatoni_2026.pdf or SBI_Passbook.jpg"
              className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={uploading || !filename.trim()}
              className="px-4 py-2 font-bold text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 rounded-xl transition-all shadow-xs flex items-center space-x-1"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{uploading ? t.common.loading : "Upload & OCR"}</span>
            </button>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-900/60 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center space-x-1.5">
          <Shield className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>All uploaded documents are privately stored and never shared without citizen approval.</span>
        </div>
      </form>
    </div>
  );
}
