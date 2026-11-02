"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { HouseholdMember } from "@/lib/db/models";
import {
  Users,
  UserPlus,
  ShieldCheck,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  User,
  Heart,
} from "lucide-react";
import Link from "next/link";

export default function HouseholdPage() {
  const { t, language } = useI18n();
  const { profile, switchProfile, isGuest } = useAuth();

  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [fullName, setFullName] = useState("");
  const [relationship, setRelationship] = useState<HouseholdMember["relationshipLabel"]>("spouse");
  const [age, setAge] = useState(38);
  const [gender, setGender] = useState("female");
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      if (!profile?.id || isGuest) {
        setMembers([]);
        setLoading(false);
        return;
      }
      const res = await fetch(`/api/citizen/household?profileId=${encodeURIComponent(profile.id)}`);
      if (res.ok) {
        const data = await res.json();
        setMembers(data.members || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [profile?.id, isGuest]);

  if (isGuest) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <Users className="w-10 h-10 mx-auto text-sky-500" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Sign in to manage household profiles</h1>
        <p className="text-sm text-slate-500">Household information is private and is not collected in a guest session.</p>
      </div>
    );
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentConfirmed) {
      alert("Explicit consent is legally required before adding an adult household member.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/citizen/household", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          relationship,
          profileId: profile?.id,
          consentConfirmed: true,
          facts: {
            age,
            gender,
            state: "Madhya Pradesh",
            annual_income: 95000,
            land_holding_acres: 2.5,
            is_taxpayer: false,
          },
        }),
      });

      if (res.ok) {
        setFullName("");
        setShowAddModal(false);
        fetchMembers();
      } else {
        alert("Failed to add member");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm("Are you sure you want to remove this family member and clear their eligibility profile?")) return;

    try {
      const res = await fetch(`/api/citizen/household?memberId=${encodeURIComponent(memberId)}&profileId=${encodeURIComponent(profile?.id || "")}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchMembers();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <Users className="w-6 h-6 text-sky-500" />
            <span>{t.household.title}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.household.subtitle}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t.household.addMember}</span>
        </button>
      </div>

      {/* Member Consent & Privacy Isolation Notice */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-navy-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
        <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-white">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Strict Household Member Isolation Principle:</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
          Under SAHAYAK privacy rules, facts and documents are strictly isolated per member. An eligibility assessment for one family member never assumes or overwrites another member&apos;s criteria.
        </p>
      </div>

      {/* Household Members List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {members.map((member) => {
          const isSelected = profile?.id === member.profileId;

          return (
            <div
              key={member.id}
              className={`p-5 rounded-2xl bg-white dark:bg-[#111827] border transition-all duration-200 shadow-xs space-y-4 ${
                isSelected
                  ? "border-sky-500 ring-2 ring-sky-500/20"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 font-bold">
                    <User className="w-5 h-5 text-sky-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {member.fullName}
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500 capitalize">
                      {member.relationshipLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-1">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
                    Consent Granted
                  </span>
                  {member.relationshipLabel !== "self" && (
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      title="Remove Member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Facts overview */}
              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-navy-900/40 text-[11px] text-slate-600 dark:text-slate-400">
                <div>
                  <span className="block text-slate-400">Age:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {member.profile?.facts?.age?.value || "Unknown"} yrs
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Gender:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                    {member.profile?.facts?.gender?.value || "Unknown"}
                  </span>
                </div>
              </div>

              {/* Action: Switch to this profile to evaluate their schemes */}
              <div className="pt-1 flex items-center justify-between">
                {isSelected ? (
                  <span className="text-xs font-bold text-sky-600 dark:text-sky-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Active Evaluation Profile</span>
                  </span>
                ) : (
                  <button
                    onClick={() => switchProfile(member.profileId)}
                    className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center space-x-1"
                  >
                    <span>{t.household.discoverForMember}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <Link
                  href={`/schemes?profileId=${member.profileId}`}
                  onClick={() => switchProfile(member.profileId)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200"
                >
                  View Schemes
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <UserPlus className="w-5 h-5 text-sky-500" />
              <span>{t.household.addMember}</span>
            </h3>

            <form onSubmit={handleAddMember} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">{t.household.memberName}</label>
                <input
                  type="text"
                  placeholder="e.g. Sunita Patel"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">{t.household.relationship}</label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <option value="spouse">{t.household.spouse}</option>
                    <option value="parent">{t.household.parent}</option>
                    <option value="child">{t.household.child}</option>
                    <option value="dependent">{t.household.dependent}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Age (Years)</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Explicit Member Consent Checkbox */}
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-2">
                <div className="flex items-start space-x-2">
                  <input
                    type="checkbox"
                    id="consent_cb"
                    checked={consentConfirmed}
                    onChange={(e) => setConsentConfirmed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-sky-600 focus:ring-sky-500 cursor-pointer"
                  />
                  <label htmlFor="consent_cb" className="text-[11px] text-amber-950 dark:text-amber-200 cursor-pointer">
                    <span className="font-bold block">{t.household.consentTitle}</span>
                    {t.household.consentText}
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting || !consentConfirmed}
                  className="px-5 py-2 font-bold rounded-xl bg-sky-600 disabled:opacity-50 text-white"
                >
                  {submitting ? t.common.loading : t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
