"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { DocumentRecord } from "@/lib/db/models";
import { DocumentUploader } from "@/components/documents/DocumentUploader";
import { OcrReviewModal } from "@/components/documents/OcrReviewModal";
import { MockDigiLockerModal } from "@/components/documents/MockDigiLockerModal";
import { CameraCaptureModal } from "@/components/documents/CameraCaptureModal";
import {
  FolderLock,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  FileCheck,
  Download,
  Lock,
  Camera,
} from "lucide-react";

export default function DocumentVaultPage() {
  const { t, language } = useI18n();
  const { profile } = useAuth();

  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeReviewDoc, setActiveReviewDoc] = useState<DocumentRecord | null>(null);
  const [showDigiLocker, setShowDigiLocker] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraDocType, setCameraDocType] = useState<string | undefined>(undefined);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/documents?profileId=${profile?.id || "prof_demo_citizen"}`);
      if (res.ok) {
        const data = await res.json();
        setDocuments(data.documents || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [profile?.id]);

  const handleDelete = async (docId: string) => {
    if (!confirm("Are you sure you want to delete this document from your vault?")) return;

    try {
      const res = await fetch(`/api/documents?id=${docId}`, { method: "DELETE" });
      if (res.ok) {
        fetchDocs();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCameraCapture = async (dataUrl: string, mimeType: string) => {
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile?.id || "prof_demo_citizen",
          documentType: cameraDocType || "aadhaar_card",
          filename: `Camera_Capture_${Date.now()}.jpg`,
          sizeBytes: 180000,
          mimeType: "image/jpeg",
        }),
      });
      if (res.ok) {
        await fetchDocs();
      }
    } catch (err) {
      console.error("Camera upload failed:", err);
    }
  };

  const handleDigiLockerDocs = async (docs: any[]) => {
    try {
      for (const doc of docs) {
        await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profileId: profile?.id || "prof_demo_citizen",
            documentType: doc.type,
            filename: `${doc.label.replace(/\s+/g, "_")}_DigiLocker.pdf`,
            sizeBytes: 210000,
            mimeType: "application/pdf",
          }),
        });
      }
      await fetchDocs();
    } catch (err) {
      console.error("DigiLocker fetch failed:", err);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <FolderLock className="w-6 h-6 text-sky-500" />
            <span>{t.documents.title}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.documents.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setShowDigiLocker(true)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white shadow-xs transition-all"
          >
            <ShieldCheck className="w-4 h-4 text-sky-200" />
            <span>DigiLocker Sandbox</span>
          </button>

          <button
            onClick={() => {
              setCameraDocType("identity");
              setShowCamera(true);
            }}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shadow-xs"
          >
            <Camera className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Camera Capture</span>
          </button>
        </div>
      </div>

      {/* Uploader Section */}
      <DocumentUploader
        profileId={profile?.id || "prof_demo_citizen"}
        onUploaded={fetchDocs}
      />

      {/* Documents List */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
          <span>Stored Documents ({documents.length})</span>
          <span className="text-[11px] text-slate-400 font-normal">
            Encrypted private local storage
          </span>
        </h3>

        {loading ? (
          <div className="text-center py-10 text-xs text-slate-500">Loading documents...</div>
        ) : documents.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            No documents in your vault yet. Upload documents like your Land Record, Bank Passbook, or Income Certificate.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.map((doc) => {
              const isReviewed = doc.reviewState === "reviewed_by_citizen";

              const handleCameraCapture = async (dataUrl: string, mimeType: string) => {
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile?.id || "prof_demo_citizen",
          documentType: cameraDocType || "aadhaar_card",
          filename: `Camera_Capture_${Date.now()}.jpg`,
          sizeBytes: 180000,
          mimeType: "image/jpeg",
        }),
      });
      if (res.ok) {
        await fetchDocs();
      }
    } catch (err) {
      console.error("Camera upload failed:", err);
    }
  };

  const handleDigiLockerDocs = async (docs: any[]) => {
    try {
      for (const doc of docs) {
        await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profileId: profile?.id || "prof_demo_citizen",
            documentType: doc.type,
            filename: `${doc.label.replace(/\s+/g, "_")}_DigiLocker.pdf`,
            sizeBytes: 210000,
            mimeType: "application/pdf",
          }),
        });
      }
      await fetchDocs();
    } catch (err) {
      console.error("DigiLocker fetch failed:", err);
    }
  };

  return (
                <div
                  key={doc.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate max-w-[200px]" title={doc.originalFilename}>
                          {doc.originalFilename}
                        </h4>
                        <span className="text-[10px] text-slate-500 uppercase font-semibold">
                          {doc.documentType.replace("_", " ")}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      title="Delete document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Extraction Review Status */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-900/40 text-[11px] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Citizen Review Status:</span>
                      {isReviewed ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirmed</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-amber-600 dark:text-amber-400 font-bold">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Review Pending</span>
                        </span>
                      )}
                    </div>

                    {doc.extractedData && (
                      <div className="pt-1 border-t border-slate-200 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                          Extracted Facts:
                        </span>
                        <div className="space-y-0.5 text-slate-600 dark:text-slate-400 font-mono text-[10px]">
                          {Object.entries(doc.extractedData).slice(0, 3).map(([k, v]) => (
                            <div key={k} className="truncate">
                              {k}: <strong className="text-slate-800 dark:text-slate-200">{String(v)}</strong>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-1 flex items-center justify-between text-xs">
                    <span className="text-[10px] text-slate-400 font-mono">
                      {(doc.sizeBytes / 1024).toFixed(0)} KB • {new Date(doc.uploadedAt).toLocaleDateString()}
                    </span>

                    <button
                      onClick={() => setActiveReviewDoc(doc)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        isReviewed
                          ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                          : "bg-sky-600 text-white hover:bg-sky-500 shadow-xs"
                      }`}
                    >
                      {isReviewed ? "Re-inspect Facts" : "Review & Verify OCR"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {activeReviewDoc && (
        <OcrReviewModal
          document={activeReviewDoc}
          profileId={profile?.id || "prof_demo_citizen"}
          onClose={() => setActiveReviewDoc(null)}
          onConfirmed={fetchDocs}
        />
      )}

      {/* DigiLocker Sandbox Modal */}
      <MockDigiLockerModal
        open={showDigiLocker}
        onClose={() => setShowDigiLocker(false)}
        onDocumentsFetched={handleDigiLockerDocs}
      />

      {/* Camera Capture Modal */}
      <CameraCaptureModal
        open={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={handleCameraCapture}
        documentTypeLabel="Camera Document Scan"
      />
    </div>
  );
}
