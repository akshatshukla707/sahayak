"use client";

import React, { useState } from "react";
import Link from 'next/link';
import { ProfileBasics } from '@/components/profile/ProfileBasics';
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import {
  ShieldAlert,
  User,
  Download,
  Trash2,
  CheckCircle2,
  Lock,
  FileCheck2,
  AlertCircle,
  LogOut,
  Pencil,
  X,
  Save,
} from "lucide-react";

export default function ProfileAndPrivacyPage() {
  const { t, language } = useI18n();
  const { profile, user, sharedDeviceMode, setSharedDeviceMode, logoutAndClearSession, refreshProfile, isGuest } = useAuth();

  const [downloading, setDownloading] = useState(false);
  const [editingFact, setEditingFact] = useState<{ key: string; value: any; type: string } | null>(null);
  const [editValue, setEditValue] = useState<string>("");
  const [savingFact, setSavingFact] = useState(false);

  if (isGuest) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <User className="w-10 h-10 mx-auto text-sky-500" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Sign in to manage your profile</h1>
        <p className="text-sm text-slate-500">Guest sessions do not contain private profile facts or documents.</p>
        <Link href="/login" className="inline-flex px-5 py-3 bg-teal-700 text-white rounded-xl font-medium">{language==='hi'?'साइन इन करें या खाता बनाएं':'Sign in or create an account'}</Link>
      </div>
    );
  }

  const handleExportData = () => {
    setDownloading(true);
    if (!profile?.id) {
      setDownloading(false);
      return;
    }
    window.location.href = `/api/privacy/export?profileId=${encodeURIComponent(profile.id)}`;
    setTimeout(() => setDownloading(false), 1500);
  };

  const handleClearSession = async () => {
    if (confirm("Are you sure you want to clear your local session and all cached data?")) {
      try {
        await fetch("/api/privacy/clear-session", { method: "POST" });
      } catch (e) {
        console.error(e);
      }
      logoutAndClearSession();
    }
  };

  const startEditFact = (key: string, fact: any) => {
    setEditingFact({
      key,
      value: fact.value,
      type: fact.valueType || typeof fact.value,
    });
    setEditValue(typeof fact.value === "object" ? JSON.stringify(fact.value) : String(fact.value));
  };

  const handleSaveFact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFact || !profile) return;
    setSavingFact(true);

    let parsedValue: any = editValue;
    if (editingFact.type === "number") {
      parsedValue = Number(editValue);
    } else if (editingFact.type === "boolean") {
      parsedValue = editValue === "true";
    }

    try {
      const res = await fetch("/api/citizen/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile.id,
          factKey: editingFact.key,
          value: parsedValue,
          valueType: editingFact.type,
          provenance: "citizen_reviewed",
        }),
      });

      if (res.ok) {
        await refreshProfile();
        setEditingFact(null);
      } else {
        alert("Failed to update profile fact.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingFact(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
          <User className="w-6 h-6 text-sky-500" />
          <span>{t.privacy.title}</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t.privacy.subtitle}
        </p>
      </div>

      {/* Shared Computer / Kiosk Mode Setting (Feature 10) */}
      <ProfileBasics key={profile?.id}/>
      <div className="p-6 rounded-2xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-800 space-y-4 shadow-xs">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-amber-950 dark:text-amber-200 flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{t.privacy.sharedModeTitle}</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl">
              {t.privacy.sharedModeDesc}
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={sharedDeviceMode}
              onChange={(e) => setSharedDeviceMode(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
          </label>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleClearSession}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-xs transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.privacy.clearSessionNow}</span>
          </button>
        </div>
      </div>

      {/* Citizen Facts Inventory */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Active Citizen Profile Facts ({Object.keys(profile?.facts || {}).length} facts)
          </h3>
          <span className="text-[11px] text-slate-500">
                  {language === "hi" ? "जानकारी बदलने के लिए एडिट पर क्लिक करें" : "Click edit to update your details"}
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 uppercase text-[10px]">
              <tr>
                <th className="p-3">Fact Key</th>
                <th className="p-3">Value</th>
                <th className="p-3">Provenance</th>
                <th className="p-3">Verification State</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {Object.entries(profile?.facts || {}).map(([key, f]) => (
                <tr key={key} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-slate-900 dark:text-white">
                    {key.replace(/_/g, " ")}
                  </td>
                  <td className="p-3 font-mono text-slate-800 dark:text-slate-200">
                    {typeof f.value === "object" ? JSON.stringify(f.value) : String(f.value)}
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {f.provenance}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="inline-flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{f.verificationStatus}</span>
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => startEditFact(key, f)}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900 border border-sky-200 dark:border-sky-800/60 transition-colors"
                      title="Edit Fact"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>{t.common.edit}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Fact Modal */}
      {editingFact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <Pencil className="w-4 h-4 text-sky-500" />
                <span>
                  {language === "hi" ? "तथ्य संशोधित करें" : "Update Profile Fact"}: {editingFact.key.replace(/_/g, " ")}
                </span>
              </h3>
              <button
                onClick={() => setEditingFact(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFact} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  {language === "hi" ? "नया मान (Value)" : "New Fact Value"}:
                </label>
                <input
                  type={editingFact.type === "number" ? "number" : "text"}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-[11px] text-sky-900 dark:text-sky-300">
                {language === "hi"
                   ? "यह जानकारी आपके द्वारा दी गई मानी जाएगी, आधिकारिक रूप से सत्यापित नहीं।"
                   : "This will be saved as information you supplied, not as officially verified information."}
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingFact(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingFact}
                  className="flex items-center space-x-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingFact ? t.common.loading : t.common.save}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Data Export & Deletion Requests */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Download className="w-4 h-4 text-sky-500" />
            <span>Export Personal Data</span>
          </h4>
          <p className="text-xs text-slate-500">
            Download a portable JSON archive of your facts, consent records, and application history.
          </p>
          <div className="pt-2">
            <button
              onClick={handleExportData}
              disabled={downloading}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200"
            >
              {downloading ? t.common.loading : t.privacy.exportData}
            </button>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Trash2 className="w-4 h-4 text-rose-500" />
            <span>Permanent Deletion</span>
          </h4>
          <p className="text-xs text-slate-500">
            Request complete erasure of your account, vault documents, and tracking records from servers.
          </p>
          <div className="pt-2">
            <button
              onClick={async () => {
                if (!profile?.id || !confirm("Delete this profile, documents, and application records permanently?")) return;
                const response = await fetch(`/api/privacy/delete?profileId=${encodeURIComponent(profile.id)}`, { method: "DELETE" });
                if (response.ok) logoutAndClearSession();
                else alert("The deletion request could not be completed.");
              }}
              disabled={!profile}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100"
            >
              {t.privacy.deleteAccount}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
