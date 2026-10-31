"use client";

import React, { useState } from "react";
import { Scheme } from "@/lib/db/models";
import { useI18n } from "@/lib/i18n";
import { Download, FileText, CheckCircle } from "lucide-react";
import { jsPDF } from "jspdf";

export function ChecklistExporter({ scheme }: { scheme: Scheme }) {
  const { t, language } = useI18n();
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPdf = () => {
    setDownloading(true);
    try {
      const doc = new jsPDF();

      // Header
      doc.setFontSize(18);
      doc.setTextColor(30, 64, 175); // Navy / Blue
      doc.text("SAHAYAK Citizen Scheme Assistant", 14, 20);

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text("Government Benefits, Made Understandable and Accessible to Everyone", 14, 26);
      doc.text(`Generated on: ${new Date().toLocaleDateString("en-IN")}`, 14, 31);

      doc.setDrawColor(203, 213, 225);
      doc.line(14, 35, 196, 35);

      // Scheme Details
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text(scheme.nameEn, 14, 45);

      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      doc.text(`Category: ${scheme.category.toUpperCase()} | Jurisdiction: ${scheme.jurisdictionType.toUpperCase()} (${scheme.jurisdictionCode})`, 14, 52);
      doc.text(`Official Source: ${scheme.officialInfoUrl}`, 14, 58);
      doc.text(`Application Portal: ${scheme.officialApplicationUrl}`, 14, 64);

      // Document Checklist Section
      doc.setFontSize(12);
      doc.setTextColor(13, 148, 136); // Teal
      doc.text("MANDATORY DOCUMENT CHECKLIST", 14, 76);

      let yPos = 86;
      scheme.requiredDocuments.forEach((docType, index) => {
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.rect(14, yPos - 4, 4, 4); // Checkbox
        const docLabel = docType.replace(/_/g, " ").toUpperCase();
        doc.text(`${index + 1}. ${docLabel}`, 22, yPos);

        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        let guidance = "Original copy for physical verification; Self-attested photocopy for submission.";
        if (docType === "bank_passbook") {
          guidance = "Must clearly show Account No, IFSC Code, and have active Direct Benefit Transfer (DBT) enabled.";
        } else if (docType === "income_certificate") {
          guidance = "Must be valid for current financial year issued by authorized Revenue Authority / Tehsildar.";
        } else if (docType === "land_record") {
          guidance = "Current digital Khasra-Khatoni copy showing registered farmer landholding.";
        }
        doc.text(`Note: ${guidance}`, 22, yPos + 5);

        yPos += 16;
      });

      // Verification Safeguards
      doc.setDrawColor(226, 232, 240);
      doc.line(14, yPos + 4, 196, yPos + 4);

      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text("CITIZEN VERIFICATION NOTICE:", 14, yPos + 12);
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      const notice = [
        "1. SAHAYAK does not retain passwords, biometric OTPs, or confidential banking credentials.",
        "2. All applications must be submitted personally by the citizen on the official portal.",
        "3. Keep original copies ready when visiting CSC or official camps.",
      ];
      notice.forEach((line, i) => {
        doc.text(line, 14, yPos + 18 + i * 5);
      });

      doc.save(`SAHAYAK_Checklist_${scheme.stableSchemeKey}.pdf`);
    } catch (e) {
      console.error("PDF generation failed:", e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownloadPdf}
      disabled={downloading}
      className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900 transition-colors shadow-xs"
    >
      <Download className="w-3.5 h-3.5" />
      <span>{downloading ? t.common.loading : t.eligibility.viewChecklist}</span>
    </button>
  );
}
