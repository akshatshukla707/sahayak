"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { SchemeUpdateProposal, AdminAuditEvent, Scheme } from "@/lib/db/models";
import {
  ShieldCheck,
  RefreshCw,
  GitCompare,
  CheckCircle2,
  XCircle,
  Clock,
  History,
  FileCheck2,
  ExternalLink,
  Layers,
  AlertTriangle,
} from "lucide-react";

export default function AdminPortalPage() {
  const { t, language } = useI18n();
  const { role } = useAuth();

  const [activeTab, setActiveTab] = useState<"updates" | "schemes" | "audit">("updates");
  const [proposals, setProposals] = useState<SchemeUpdateProposal[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditEvent[]>([]);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProposal, setSelectedProposal] = useState<SchemeUpdateProposal | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  const handleScanSources = async () => {
    setScanning(true);
    setScanResult(null);
    try {
      const res = await fetch("/api/admin/scan-sources", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setScanResult(`Scan complete! ${data.newProposals} new update proposals detected.`);
        await fetchAdminData();
      }
    } catch (err) {
      console.error("Scan sources failed:", err);
    } finally {
      setScanning(false);
    }
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [propRes, auditRes, schemesRes] = await Promise.all([
        fetch("/api/admin/update-proposals"),
        fetch("/api/admin/audit-logs"),
        fetch("/api/schemes"),
      ]);

      if (propRes.ok) {
        const p = await propRes.json();
        setProposals(p.proposals || []);
        if (p.proposals?.length > 0 && !selectedProposal) {
          setSelectedProposal(p.proposals[0]);
        }
      }
      if (auditRes.ok) {
        const a = await auditRes.json();
        setAuditLogs(a.auditLogs || []);
      }
      if (schemesRes.ok) {
        const s = await schemesRes.json();
        setSchemes(s.schemes || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleApprove = async (proposalId: string) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/update-proposals/${proposalId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewerName: "Senior Admin (V. Rao)" }),
      });
      if (res.ok) {
        await fetchAdminData();
        alert("Proposed update approved! New immutable rule version created and activated.");
      } else {
        alert("Failed to approve update");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (proposalId: string) => {
    const reason = prompt("Enter reason for rejection:", "Does not match official state gazette publication.");
    if (!reason) return;

    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/update-proposals/${proposalId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewerName: "Senior Admin (V. Rao)", reason }),
      });
      if (res.ok) {
        await fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <ShieldCheck className="w-6 h-6 text-purple-600" />
            <span>{t.admin.title}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.admin.subtitle}
          </p>
        </div>

        {/* Header Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleScanSources}
            disabled={scanning}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-xs disabled:opacity-50 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanning ? "animate-spin" : ""}`} />
            <span>{scanning ? "Scanning..." : "Scan Official Sources"}</span>
          </button>

          {/* Tab Switcher */}
          <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab("updates")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === "updates" ? "bg-white dark:bg-navy-900 text-sky-600 dark:text-sky-400 shadow-xs" : "text-slate-500"
              }`}
            >
              {t.admin.tabUpdates} ({proposals.filter((p) => p.status === "pending_review").length})
            </button>
            <button
              onClick={() => setActiveTab("schemes")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === "schemes" ? "bg-white dark:bg-navy-900 text-sky-600 dark:text-sky-400 shadow-xs" : "text-slate-500"
              }`}
            >
              {t.admin.tabSchemes}
            </button>
            <button
              onClick={() => setActiveTab("audit")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === "audit" ? "bg-white dark:bg-navy-900 text-sky-600 dark:text-sky-400 shadow-xs" : "text-slate-500"
              }`}
            >
              {t.admin.tabAudit}
            </button>
          </div>
        </div>
      </div>

      {/* Scan Result Alert */}
      {scanResult && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="font-semibold">{scanResult}</span>
          </div>
          <button onClick={() => setScanResult(null)} className="text-xs font-bold text-slate-400 hover:text-slate-600">
            Dismiss
          </button>
        </div>
      )}

      {/* Critical Invariant Banner */}
      <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-900 dark:text-purple-200 flex items-start space-x-2.5">
        <AlertTriangle className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed font-medium">
          {t.admin.immutableNotice}
        </p>
      </div>

      {/* Tab 1: Source Monitoring & Rule Updates (Feature 9) */}
      {activeTab === "updates" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List of Detected Proposals */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pending Proposals ({proposals.length})
            </h3>

            {proposals.map((prop) => {
              const isSelected = selectedProposal?.id === prop.id;
              const isPending = prop.status === "pending_review";

              return (
                <div
                  key={prop.id}
                  onClick={() => setSelectedProposal(prop)}
                  className={`p-4 rounded-2xl border text-xs space-y-2 cursor-pointer transition-all ${
                    isSelected
                      ? "bg-white dark:bg-[#111827] border-purple-500 ring-2 ring-purple-500/20 shadow-xs"
                      : "bg-white/60 dark:bg-[#111827]/60 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white truncate max-w-[170px]">
                      {prop.sourceTitle}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isPending
                          ? "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300"
                          : prop.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {prop.status.replace("_", " ")}
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-400 line-clamp-2">
                    {language === "hi" ? prop.summaryHi : prop.summaryEn}
                  </p>

                  <span className="text-[10px] font-mono text-slate-400 block pt-1">
                    Detected: {new Date(prop.detectedAt).toLocaleDateString()}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Proposal Review & Side-by-Side Diff */}
          <div className="lg:col-span-2 space-y-6">
            {selectedProposal ? (
              <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {selectedProposal.sourceTitle}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center space-x-1 pt-1">
                      <span>Monitored URL:</span>
                      <a
                        href={selectedProposal.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center"
                      >
                        <span>{selectedProposal.sourceUrl}</span>
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </a>
                    </p>
                  </div>

                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    Type: {selectedProposal.changeType.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-900/40 text-xs space-y-1">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    Change Summary:
                  </span>
                  <p className="text-slate-600 dark:text-slate-400">
                    {language === "hi" ? selectedProposal.summaryHi : selectedProposal.summaryEn}
                  </p>
                </div>

                {/* Side-by-Side Structured Diff */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
                    <GitCompare className="w-4 h-4 text-purple-500" />
                    <span>{t.admin.diffTitle}</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                    {/* Old Snapshot */}
                    <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-2">
                      <span className="font-bold text-rose-800 dark:text-rose-300 block">
                        Current Active Rules:
                      </span>
                      <pre className="text-[11px] text-slate-800 dark:text-slate-300 whitespace-pre-wrap overflow-x-auto">
                        {JSON.stringify(selectedProposal.oldRuleSnapshotJson, null, 2)}
                      </pre>
                    </div>

                    {/* Proposed Snapshot */}
                    <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-2">
                      <span className="font-bold text-emerald-800 dark:text-emerald-300 block">
                        Proposed New Rules:
                      </span>
                      <pre className="text-[11px] text-slate-800 dark:text-slate-300 whitespace-pre-wrap overflow-x-auto">
                        {JSON.stringify(selectedProposal.proposedRuleSnapshotJson, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>

                {/* Reviewer Actions */}
                {selectedProposal.status === "pending_review" ? (
                  <div className="pt-2 flex justify-end space-x-3">
                    <button
                      onClick={() => handleReject(selectedProposal.id)}
                      disabled={actionLoading}
                      className="px-4 py-2 text-xs font-bold rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 transition-colors"
                    >
                      {t.admin.rejectUpdate}
                    </button>
                    <button
                      onClick={() => handleApprove(selectedProposal.id)}
                      disabled={actionLoading}
                      className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
                    >
                      {actionLoading ? t.common.loading : t.admin.approveUpdate}
                    </button>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    Decision: <strong>{selectedProposal.status.toUpperCase()}</strong> by {selectedProposal.reviewedBy} on {new Date(selectedProposal.reviewedAt || "").toLocaleDateString()}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                Select a proposed update to inspect rule diff.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Scheme Catalog Overview */}
      {activeTab === "schemes" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Active Verified Schemes ({schemes.length})
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Scheme Key</th>
                  <th className="p-3">Official Title</th>
                  <th className="p-3">Jurisdiction</th>
                  <th className="p-3">Active Version</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {schemes.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">
                      {s.stableSchemeKey}
                    </td>
                    <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">
                      {s.nameEn}
                    </td>
                    <td className="p-3 capitalize">{s.jurisdictionType} ({s.jurisdictionCode})</td>
                    <td className="p-3 font-mono font-bold text-sky-600">
                      {s.activeRuleVersionId}
                    </td>
                    <td className="p-3">
                      <a
                        href={s.officialInfoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-600 hover:underline flex items-center space-x-1"
                      >
                        <span>Official URL</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: System Audit Logs */}
      {activeTab === "audit" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Immutable Audit Trail ({auditLogs.length} events)
          </h3>

          <div className="space-y-2 text-xs">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-900/40 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] text-slate-800 dark:text-slate-300">
                      {log.action}
                    </span>
                    <span className="text-slate-500 font-mono text-[10px]">
                      {log.objectType}: {log.objectId}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">
                    {log.details}
                  </p>
                </div>

                <div className="text-right shrink-0 text-[10px] text-slate-400 font-mono">
                  <div>{log.actorId} ({log.actorRole})</div>
                  <div>{new Date(log.timestamp).toLocaleString("en-IN")}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
