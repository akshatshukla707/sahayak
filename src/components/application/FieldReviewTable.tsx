"use client";

import React from "react";
import { FieldMapping } from "@/lib/portal_adapters/adapterInterface";
import { useI18n } from "@/lib/i18n";
import { CheckCircle2, AlertCircle, Edit2 } from "lucide-react";

interface FieldReviewTableProps {
  fields: FieldMapping[];
  onFieldValueChange: (portalFieldId: string, newValue: any) => void;
}

export function FieldReviewTable({ fields, onFieldValueChange }: FieldReviewTableProps) {
  const { t, language } = useI18n();

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-100 dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold uppercase tracking-wider text-[11px]">
          <tr>
            <th className="p-3">{t.prep.portalField}</th>
            <th className="p-3">{t.prep.profileValue}</th>
            <th className="p-3">{t.prep.provenance}</th>
            <th className="p-3">{t.common.status}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#111827]">
          {fields.map((field) => (
            <tr key={field.portalFieldId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
              <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                <div>{language === "hi" ? field.fieldLabelHi : field.fieldLabelEn}</div>
                <div className="text-[10px] text-slate-400 font-mono">{field.portalFieldId}</div>
              </td>

              <td className="p-3">
                <input
                  type="text"
                  value={field.proposedValue === null || field.proposedValue === undefined ? "" : field.proposedValue}
                  onChange={(e) => onFieldValueChange(field.portalFieldId, e.target.value)}
                  placeholder="Enter manual value..."
                  className={`w-full max-w-xs px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-sky-500 ${
                    field.isMissing
                      ? "bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  }`}
                />
              </td>

              <td className="p-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {field.provenance}
                </span>
              </td>

              <td className="p-3">
                {field.isMissing ? (
                  <span className="inline-flex items-center space-x-1 text-amber-600 dark:text-amber-400 font-bold text-[11px]">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Requires Manual Entry</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mapped</span>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
