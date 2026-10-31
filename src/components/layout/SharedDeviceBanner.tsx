"use client";

import React from "react";
import { useAuth } from "@/lib/auth/authContext";
import { useI18n } from "@/lib/i18n";
import { ShieldAlert, Trash2, X } from "lucide-react";

export function SharedDeviceBanner() {
  const { sharedDeviceMode, setSharedDeviceMode, logoutAndClearSession } = useAuth();
  const { t } = useI18n();

  if (!sharedDeviceMode) return null;

  return (
    <div className="bg-amber-500/15 dark:bg-amber-500/20 border-b border-amber-500/30 px-4 py-2 text-xs text-amber-900 dark:text-amber-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="font-semibold">{t.nav.sharedDeviceNotice}:</span>
          <span>{t.privacy.sharedModeDesc}</span>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={logoutAndClearSession}
            className="flex items-center space-x-1 font-semibold text-rose-600 dark:text-rose-400 hover:underline bg-white/70 dark:bg-navy-900/60 px-2.5 py-1 rounded border border-rose-300 dark:border-rose-800"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            {t.privacy.clearSessionNow}
          </button>
          <button
            onClick={() => setSharedDeviceMode(false)}
            className="text-slate-500 hover:text-slate-800 dark:hover:text-white"
            title="Dismiss Mode"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
