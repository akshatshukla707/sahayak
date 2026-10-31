'use client';

import React, { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import {
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  X,
  FileCheck2,
  CheckCircle2,
} from 'lucide-react';

interface OfficialPortalModalProps {
  schemeName: string;
  officialApplicationUrl?: string;
  officialInfoUrl?: string;
  departmentName?: string;
}

export function OfficialPortalModal({
  schemeName,
  officialApplicationUrl,
  officialInfoUrl,
  departmentName,
}: OfficialPortalModalProps) {
  const { language } = useI18n();
  const isHi = language === 'hi';
  const [isOpen, setIsOpen] = useState(false);

  const targetUrl = officialApplicationUrl || officialInfoUrl;
  const isDirectApp = Boolean(officialApplicationUrl);

  let targetDomain = '';
  try {
    if (targetUrl) {
      targetDomain = new URL(targetUrl).hostname;
    }
  } catch {
    targetDomain = 'Official Portal';
  }

  const isApprovedGovDomain =
    targetDomain.endsWith('.gov.in') ||
    targetDomain.endsWith('.nic.in') ||
    targetDomain.endsWith('.mp.gov.in');

  const handleProceed = () => {
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      setIsOpen(false);
    }
  };

  if (!targetUrl) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center space-x-2 group"
      >
        <ShieldCheck className="w-4 h-4 text-emerald-200" />
        <span>
          {isDirectApp
            ? isHi
              ? 'आधिकारिक सरकारी पोर्टल पर आवेदन करें'
              : 'Apply on Official Government Portal'
            : isHi
            ? 'आधिकारिक दिशानिर्देश पोर्टल देखें'
            : 'View Official Guidelines Portal'}
        </span>
        <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </button>

      {/* Confirmation Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fadeIn">
          <div className="relative w-full max-w-lg p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 text-left">
            {/* Close button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-start space-x-3 pr-8">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {isHi ? 'आधिकारिक सरकारी पोर्टल पर पुनर्निर्देशन' : 'Official Portal Redirection Notice'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {schemeName}
                </p>
              </div>
            </div>

            {/* Notice Content */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {isHi ? 'लक्ष्य आधिकारिक डोमेन:' : 'Authoritative Domain:'}
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                  {targetDomain}
                </span>
              </div>

              {departmentName && (
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{isHi ? 'नोडल विभाग:' : 'Nodal Department:'}</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300 text-right">{departmentName}</span>
                </div>
              )}

              {isApprovedGovDomain ? (
                <div className="flex items-center space-x-1.5 text-emerald-700 dark:text-emerald-400 font-semibold text-[11px]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{isHi ? 'सत्यापित भारत सरकार / राज्य पोर्टल' : 'Verified Authoritative Government Web Portal'}</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5 text-amber-600 font-semibold text-[11px]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{isHi ? 'बाहरी पोर्टल पर पुनर्निर्देशित किया जा रहा है' : 'External Portal Redirection'}</span>
                </div>
              )}
            </div>

            {/* Side-by-side guidance advisory */}
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p className="leading-relaxed">
                {isHi
                  ? 'आप अब SAHAYAK छोड़ रहे हैं और आधिकारिक सरकारी पोर्टल पर जा रहे हैं जहाँ आपका अंतिम अधिकृत आवेदन जमा होगा।'
                  : 'You are now leaving SAHAYAK to submit your authentic application on the government authority portal.'}
              </p>
              <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 text-sky-900 dark:text-sky-200 flex items-start space-x-2">
                <FileCheck2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-relaxed">
                  {isHi
                    ? 'सुझाव: यह पोर्टल नए टैब में खुलेगा। फॉर्म भरते समय फील्ड समझने के लिए आप इस टैब में SAHAYAK फॉर्म गाइड का उपयोग जारी रख सकते हैं।'
                    : 'Tip: The portal will open in a new tab. You can keep SAHAYAK open in this tab to consult your document checklist and field guide side-by-side.'}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                onClick={handleProceed}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all flex items-center space-x-1.5"
              >
                <span>{isHi ? 'पोर्टल पर आगे बढ़ें' : 'Proceed to Official Portal'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
