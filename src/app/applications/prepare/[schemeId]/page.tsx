"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { ApplicationPrepWorkflow } from "@/components/application/ApplicationPrepWorkflow";
import { ArrowLeft, Sparkles, RefreshCw } from "lucide-react";
import Link from "next/link";

export default function ApplicationPreparePage() {
  const params = useParams();
  const schemeId = params.schemeId as string;
  const { t, language } = useI18n();
  const { profile } = useAuth();

  const [scheme, setScheme] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScheme = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/schemes/${schemeId}`);
        if (res.ok) {
          const data = await res.json();
          setScheme(data.scheme);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchScheme();
  }, [schemeId]);

  if (loading) {
    return (
      <div className="text-center py-20 text-xs text-slate-500">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-sky-500" />
        <span>Initializing Application Preparation Agent...</span>
      </div>
    );
  }

  if (!scheme || !profile) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Scheme or profile not found.{" "}
        <Link href="/schemes" className="text-sky-600 underline">
          Back to schemes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back Link */}
      <Link
        href={`/schemes/${scheme.id}`}
        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Scheme Details</span>
      </Link>

      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center space-x-2 text-sky-600 dark:text-sky-400 text-xs font-bold mb-1">
          <Sparkles className="w-4 h-4" />
          <span>{t.prep.title}</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {language === "hi" ? scheme.nameHi : scheme.nameEn}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t.prep.subtitle}
        </p>
      </div>

      {/* Preparation Workflow */}
      <ApplicationPrepWorkflow scheme={scheme} profile={profile} />
    </div>
  );
}
