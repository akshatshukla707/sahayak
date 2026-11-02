"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { ApplicationRecord } from "@/lib/db/models";
import { TimelineView } from "@/components/application/TimelineView";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  PlusCircle,
  Building,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

export default function ApplicationsPage() {
  const { t, language } = useI18n();
  const { profile, isGuest } = useAuth();

  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchApps = async () => {
    setLoading(true);
    try {
      if (!profile?.id || isGuest) {
        setApplications([]);
        setLoading(false);
        return;
      }
      const res = await fetch(`/api/applications?profileId=${encodeURIComponent(profile.id)}`);
      if (res.ok) {
        const data = await res.json();
        setApplications(data.applications || []);
        if (data.applications?.length > 0 && !selectedAppId) {
          setSelectedAppId(data.applications[0].id);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, [profile?.id, isGuest]);

  const selectedApp = applications.find((a) => a.id === selectedAppId);

  if (isGuest) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <ClipboardList className="w-10 h-10 mx-auto text-sky-500" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Sign in to track applications</h1>
        <p className="text-sm text-slate-500">Guest users can prepare public information but application records belong to a citizen profile.</p>
        <Link href="/schemes" className="inline-flex px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-bold">Explore schemes</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <ClipboardList className="w-6 h-6 text-sky-500" />
            <span>{t.tracking.title}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.tracking.subtitle}
          </p>
        </div>

        <Link
          href="/schemes"
          className="flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Apply For Another Scheme</span>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-xs text-slate-500">
          Loading application records...
        </div>
      ) : applications.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-500 text-xs">
          No applications started yet. Discover schemes you qualify for and prepare an application.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Applications Sidebar List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Applications ({applications.length})
            </h3>
            {applications.map((app) => {
              const isSelected = app.id === selectedAppId;

              return (
                <div
                  key={app.id}
                  onClick={() => setSelectedAppId(app.id)}
                  className={`p-4 rounded-2xl border text-xs space-y-2 cursor-pointer transition-all ${
                    isSelected
                      ? "bg-white dark:bg-[#111827] border-sky-500 ring-2 ring-sky-500/20 shadow-sm"
                      : "bg-white/60 dark:bg-[#111827]/60 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {language === "hi" ? app.schemeNameHi : app.schemeNameEn}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300">
                      {app.currentStage.replace("_", " ")}
                    </span>
                  </div>

                  <p className="font-mono text-slate-500">
                    Ref: <strong className="text-slate-800 dark:text-slate-200">{app.referenceNumber}</strong>
                  </p>

                  <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                    <span>Source: {app.currentStatusSource}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Main Selected Application Timeline Area */}
          <div className="lg:col-span-2 space-y-6">
            {selectedApp ? (
              <>
                {/* Application Header Card */}
                <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {language === "hi" ? selectedApp.schemeNameHi : selectedApp.schemeNameEn}
                      </h2>
                      <p className="text-xs text-slate-500 font-mono">
                        Reference Number: <strong className="text-slate-900 dark:text-white">{selectedApp.referenceNumber}</strong>
                      </p>
                    </div>

                    {selectedApp.officialStatusUrl && (
                      <a
                        href={selectedApp.officialStatusUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1 text-xs text-sky-600 dark:text-sky-400 hover:underline font-semibold"
                      >
                        <span>Check Official Status</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Timeline Component */}
                <TimelineView
                  application={selectedApp}
                  onEventAdded={fetchApps}
                />
              </>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                Select an application to view its tracking timeline.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
