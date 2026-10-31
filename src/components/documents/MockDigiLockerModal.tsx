"use client";

import React, { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { X, ShieldCheck, ChevronRight, Loader2, CheckCircle2, AlertTriangle, ExternalLink, FileText } from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    id: "DL-DEMO-1001",
    persona: "Ram Sevak Patel — Farmer, Sehore, MP",
    personaHi: "राम सेवक पटेल — किसान, सीहोर, मध्य प्रदेश",
    documents: [
      { type: "aadhaar_card", label: "Aadhaar Card", labelHi: "आधार कार्ड", number: "XXXX-XXXX-4832", issuer: "UIDAI", date: "2019-04-15", status: "VERIFIED_DEMO" },
      { type: "land_record", label: "Khasra-Khatoni (Land Record)", labelHi: "खसरा-खतौनी (भूमि अभिलेख)", number: "142/2 – Sehore", issuer: "MP Revenue Dept", date: "2024-03-01", status: "VERIFIED_DEMO" },
      { type: "bank_passbook", label: "SBI Bank Account Passbook", labelHi: "भारतीय स्टेट बैंक खाता पासबुक", number: "XXXXXX7890", issuer: "State Bank of India", date: "2026-01-10", status: "VERIFIED_DEMO" },
    ],
  },
  {
    id: "DL-DEMO-1002",
    persona: "Sunita Patel — Homemaker, Sehore, MP",
    personaHi: "सुनीता पटेल — गृहिणी, सीहोर, मध्य प्रदेश",
    documents: [
      { type: "aadhaar_card", label: "Aadhaar Card", labelHi: "आधार कार्ड", number: "XXXX-XXXX-7621", issuer: "UIDAI", date: "2020-07-22", status: "VERIFIED_DEMO" },
      { type: "income_certificate", label: "Income Certificate", labelHi: "आय प्रमाण-पत्र", number: "INC/MP/2025/001892", issuer: "Tehsildar Ashta", date: "2025-12-01", status: "VERIFIED_DEMO" },
      { type: "domicile_certificate", label: "Domicile / Residence Certificate", labelHi: "मूल निवासी प्रमाण-पत्र", number: "DOM/MP/SEH/2024/0044", issuer: "SDM Ashta", date: "2024-06-15", status: "VERIFIED_DEMO" },
    ],
  },
  {
    id: "DL-DEMO-1003",
    persona: "Ramkishor Verma — Senior Citizen BPL, Rewa, MP",
    personaHi: "रामकिशोर वर्मा — वृद्ध नागरिक BPL, रीवा, मध्य प्रदेश",
    documents: [
      { type: "aadhaar_card", label: "Aadhaar Card", labelHi: "आधार कार्ड", number: "XXXX-XXXX-2211", issuer: "UIDAI", date: "2018-11-05", status: "VERIFIED_DEMO" },
      { type: "income_certificate", label: "BPL Income Certificate", labelHi: "बीपीएल आय प्रमाण-पत्र", number: "BPL/REW/2025/0089", issuer: "Tehsildar Rewa", date: "2025-03-12", status: "VERIFIED_DEMO" },
      { type: "disability_certificate", label: "Disability Certificate (40%)", labelHi: "दिव्यांगता प्रमाण-पत्र", number: "DIS/MP/REW/2023/0031", issuer: "CMO Rewa", date: "2023-08-18", status: "VERIFIED_DEMO" },
    ],
  },
  {
    id: "DL-DEMO-1004",
    persona: "Priya Sharma — College Student, Bhopal, MP",
    personaHi: "प्रिया शर्मा — कॉलेज छात्रा, भोपाल, मध्य प्रदेश",
    documents: [
      { type: "aadhaar_card", label: "Aadhaar Card", labelHi: "आधार कार्ड", number: "XXXX-XXXX-9104", issuer: "UIDAI", date: "2021-02-14", status: "VERIFIED_DEMO" },
      { type: "educational_certificate", label: "Class 12 Marksheet (MP Board 78%)", labelHi: "कक्षा 12वीं अंकसूची (MP Board 78%)", number: "MPBSE/2024/BHO/4412", issuer: "MP Board of Secondary Education", date: "2024-05-28", status: "VERIFIED_DEMO" },
      { type: "income_certificate", label: "Parent Income Certificate", labelHi: "अभिभावक की आय प्रमाण-पत्र", number: "INC/BHO/2025/00412", issuer: "SDM Bhopal", date: "2025-01-07", status: "VERIFIED_DEMO" },
    ],
  },
  {
    id: "DL-DEMO-1005",
    persona: "Ramesh Nishad — Street Vendor, Indore, MP",
    personaHi: "रमेश निषाद — सड़क विक्रेता, इंदौर, मध्य प्रदेश",
    documents: [
      { type: "aadhaar_card", label: "Aadhaar Card", labelHi: "आधार कार्ड", number: "XXXX-XXXX-5587", issuer: "UIDAI", date: "2019-09-21", status: "VERIFIED_DEMO" },
      { type: "bank_passbook", label: "Canara Bank Account", labelHi: "केनरा बैंक खाता पासबुक", number: "XXXXXX3341", issuer: "Canara Bank", date: "2026-02-01", status: "VERIFIED_DEMO" },
      { type: "domicile_certificate", label: "Residence Certificate, Indore", labelHi: "मूल निवासी प्रमाण-पत्र, इंदौर", number: "DOM/IND/2024/0521", issuer: "SDM Indore", date: "2024-07-11", status: "VERIFIED_DEMO" },
    ],
  },
];

type ModalStep = "select_account" | "consent" | "fetching" | "documents";

interface Props {
  open: boolean;
  onClose: () => void;
  onDocumentsFetched?: (docs: typeof DEMO_ACCOUNTS[0]["documents"]) => void;
}

export function MockDigiLockerModal({ open, onClose, onDocumentsFetched }: Props) {
  const { language } = useI18n();
  const [step, setStep] = useState<ModalStep>("select_account");
  const [selectedAccount, setSelectedAccount] = useState<typeof DEMO_ACCOUNTS[0] | null>(null);
  const [captcha, setCaptcha] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [fetchedDocs, setFetchedDocs] = useState<typeof DEMO_ACCOUNTS[0]["documents"]>([]);

  const handleSelectAccount = (account: typeof DEMO_ACCOUNTS[0]) => {
    setSelectedAccount(account);
    setStep("consent");
    setConsentChecked(false);
    setCaptcha("");
    setSelectedDocs(account.documents.map((d) => d.type));
  };

  const handleFetch = async () => {
    if (!consentChecked || captcha.trim().length < 4) return;
    setStep("fetching");
    await new Promise((r) => setTimeout(r, 2000));
    const docs = selectedAccount!.documents.filter((d) => selectedDocs.includes(d.type));
    setFetchedDocs(docs);
    setStep("documents");
    onDocumentsFetched?.(docs);
  };

  const resetModal = () => {
    setStep("select_account");
    setSelectedAccount(null);
    setCaptcha("");
    setConsentChecked(false);
    setSelectedDocs([]);
    setFetchedDocs([]);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-[#111827] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-sky-600 to-blue-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-sm">Mock DigiLocker</h2>
              <p className="text-xs text-blue-100">Demonstration · Synthetic documents only</p>
            </div>
          </div>
          <button onClick={() => { resetModal(); onClose(); }} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Demo Notice */}
        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>This demonstration uses synthetic data and does not connect to official DigiLocker or access real documents.</span>
        </div>

        <div className="overflow-y-auto flex-1 p-4">
          {/* Step 1: Select Demo Account */}
          {step === "select_account" && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3">
                {language === "hi" ? "डेमो खाता चुनें" : "Select a Demo Account"}
              </h3>
              {DEMO_ACCOUNTS.map((acc) => (
                <button key={acc.id} onClick={() => handleSelectAccount(acc)}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-sky-400 dark:hover:border-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/30 transition-all flex items-center justify-between group">
                  <div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white">
                      {language === "hi" ? acc.personaHi : acc.persona}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">ID: {acc.id} • {acc.documents.length} documents available</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 transition-colors" />
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Consent & CAPTCHA */}
          {step === "consent" && selectedAccount && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <button onClick={resetModal} className="text-xs text-sky-600 hover:underline">← Back</button>
                <span className="text-slate-400">|</span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Authorize Document Access</h3>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Fetching for</p>
                <p className="font-bold text-sm text-slate-900 dark:text-white">{language === "hi" ? selectedAccount.personaHi : selectedAccount.persona}</p>
              </div>

              {/* Document selection */}
              <div>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Select documents to fetch:</p>
                <div className="space-y-2">
                  {selectedAccount.documents.map((doc) => (
                    <label key={doc.type} className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                      <input type="checkbox" checked={selectedDocs.includes(doc.type)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedDocs([...selectedDocs, doc.type]);
                          else setSelectedDocs(selectedDocs.filter((d) => d !== doc.type));
                        }}
                        className="w-4 h-4 text-sky-600 rounded border-slate-300" />
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{language === "hi" ? doc.labelHi : doc.label}</p>
                        <p className="text-xs text-slate-500">Issued by: {doc.issuer}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Consent */}
              <label className="flex items-start gap-3 p-3 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 cursor-pointer">
                <input type="checkbox" checked={consentChecked} onChange={(e) => setConsentChecked(e.target.checked)} className="mt-0.5 w-4 h-4 text-emerald-600 rounded" />
                <p className="text-xs text-emerald-800 dark:text-emerald-200">
                  I authorize SAHAYAK to fetch the selected documents from DigiLocker for eligibility assessment only. My documents will not be shared with any third party.
                </p>
              </label>

              {/* Mock CAPTCHA */}
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">Verify you are human (enter &quot;DEMO&quot;):</label>
                <div className="flex gap-2">
                  <div className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 font-mono font-bold text-slate-700 dark:text-slate-200 tracking-widest text-sm select-none">
                    D E M O
                  </div>
                  <input value={captcha} onChange={(e) => setCaptcha(e.target.value.toUpperCase())} placeholder="Type DEMO" maxLength={4}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono" />
                </div>
              </div>

              <button onClick={handleFetch} disabled={!consentChecked || captcha.trim() !== "DEMO" || selectedDocs.length === 0}
                className="w-full py-3 rounded-xl font-bold text-sm bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors">
                Fetch Documents from DigiLocker →
              </button>
            </div>
          )}

          {/* Step 3: Fetching */}
          {step === "fetching" && (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <Loader2 className="w-12 h-12 text-sky-600 animate-spin" />
              <p className="font-semibold text-slate-700 dark:text-slate-200">Connecting to DigiLocker...</p>
              <p className="text-xs text-slate-500">Verifying consent and fetching documents securely.</p>
            </div>
          )}

          {/* Step 4: Documents */}
          {step === "documents" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Documents Fetched Successfully</h3>
              </div>
              <p className="text-xs text-slate-500">The following documents have been added to your SAHAYAK document vault with VERIFIED_DEMO status.</p>
              <div className="space-y-2">
                {fetchedDocs.map((doc) => (
                  <div key={doc.type} className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{language === "hi" ? doc.labelHi : doc.label}</p>
                        <p className="text-xs text-slate-500">No: {doc.number} • Issuer: {doc.issuer}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
              <button onClick={() => { resetModal(); onClose(); }}
                className="w-full py-3 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
                Done — View in Document Vault →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
