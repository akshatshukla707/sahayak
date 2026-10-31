"use client";

import React, { useState } from "react";
import { Scheme, CitizenProfile } from "@/lib/db/models";
import { useI18n } from "@/lib/i18n";
import { FieldReviewTable } from "./FieldReviewTable";
import { OfficialPortalModal } from "@/components/scheme/OfficialPortalModal";
import { getPortalAdapter } from "@/lib/portal_adapters";
import { FieldMapping } from "@/lib/portal_adapters/adapterInterface";
import {
  ShieldAlert,
  CheckSquare,
  ExternalLink,
  ArrowRight,
  Sparkles,
  Lock,
  Layers,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ApplicationPrepWorkflowProps {
  scheme: Scheme;
  profile: CitizenProfile;
}

export function ApplicationPrepWorkflow({ scheme, profile }: ApplicationPrepWorkflowProps) {
  const { t, language } = useI18n();
  const router = useRouter();

  // Instantiate adapter dynamically based on scheme
  const adapter = getPortalAdapter(scheme.id);
  const initialResult = adapter.generateFieldMapping(profile);

  const [fieldMappings, setFieldMappings] = useState<FieldMapping[]>(initialResult.mappedFields);
  const [citizenConsentChecked, setCitizenConsentChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldValueChange = (portalFieldId: string, newValue: any) => {
    setFieldMappings((prev) =>
      prev.map((f) =>
        f.portalFieldId === portalFieldId
          ? {
              ...f,
              proposedValue: newValue,
              isMissing: newValue === null || newValue === undefined || newValue === "",
              provenance: "citizen_entered",
            }
          : f
      )
    );
  };

  const missingCount = fieldMappings.filter((f) => f.isMissing).length;

  const handleLaunchMockPortal = () => {
    if (!citizenConsentChecked) {
      alert("Please confirm the self-declaration checkbox before opening the portal.");
      return;
    }

    // Save current prepared state in session storage for the mock portal to consume
    sessionStorage.setItem(
      `sahayak_prep_${scheme.id}`,
      JSON.stringify({
        schemeId: scheme.id,
        fields: fieldMappings,
        consentGrantedAt: new Date().toISOString(),
      })
    );

    router.push(`/mock-portal/${scheme.id}`);
  };

  return (
    <div className="space-y-6">
      {/* Workflow Step Indicator */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-300 font-semibold">
          1. Profile Analyzed
        </div>
        <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-300 font-semibold">
          2. Fields Mapped
        </div>
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 font-semibold">
          3. Citizen Review
        </div>
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold">
          4. Portal Launch
        </div>
      </div>

      {/* Official Route Notice */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-sky-500" />
            <span>{t.prep.officialPortalUrl}</span>
          </h3>
          <a
            href={scheme.officialApplicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-sky-600 dark:text-sky-400 hover:underline flex items-center space-x-1 font-semibold"
          >
            <span>Visit Live Government Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {language === "hi" ? scheme.applicationRouteDescriptionHi : scheme.applicationRouteDescriptionEn}
        </p>
      </div>

      {/* Security Safeguards Banner */}
      <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-navy-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
        <div className="flex items-center space-x-1.5 font-bold text-slate-900 dark:text-white">
          <Lock className="w-4 h-4 text-emerald-500" />
          <span>Security & Invariant Guarantees:</span>
        </div>
        <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
          <li>SAHAYAK never captures portal passwords, OTPs, or CAPTCHA answers.</li>
          <li>All mapped values come directly from your verified profile facts with full provenance.</li>
          <li>You retain total control over the final application submission.</li>
        </ul>
      </div>

      {/* Field Review Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t.prep.mappedFields} ({fieldMappings.length - missingCount}/{fieldMappings.length} Ready)
          </h3>
          {missingCount > 0 && (
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-800">
              {missingCount} field(s) require manual input
            </span>
          )}
        </div>

        <FieldReviewTable
          fields={fieldMappings}
          onFieldValueChange={handleFieldValueChange}
        />
      </div>

      {/* Citizen Declaration & Consent Gate */}
      <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 space-y-3">
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            id="citizen_consent_cb"
            checked={citizenConsentChecked}
            onChange={(e) => setCitizenConsentChecked(e.target.checked)}
            className="mt-1 w-4 h-4 rounded text-sky-600 focus:ring-sky-500 cursor-pointer"
          />
          <label htmlFor="citizen_consent_cb" className="text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
            <span className="font-bold block text-slate-900 dark:text-white mb-0.5">
              {t.prep.citizenDeclarationTitle}
            </span>
            {t.prep.citizenDeclarationText}
          </label>
        </div>
      </div>

      {/* Action CTA: demonstration vs official portal */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <OfficialPortalModal
          schemeName={scheme.nameEn}
          officialApplicationUrl={scheme.officialApplicationUrl}
          officialInfoUrl={scheme.officialInfoUrl}
          departmentName={scheme.jurisdictionCode === "CENTRAL" ? "Central Ministry" : `${scheme.jurisdictionCode} State Department`}
        />

        <button
          onClick={handleLaunchMockPortal}
          disabled={!citizenConsentChecked}
          className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 disabled:opacity-50 transition-all border border-slate-200 dark:border-slate-700"
        >
          <span>{t.prep.openMockPortal} (Demonstration)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
