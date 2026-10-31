"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import {
  Sparkles,
  ShieldCheck,
  UserCheck,
  Building2,
  FolderLock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileText,
  Wheat,
  GraduationCap,
  Users,
} from "lucide-react";

const INDIAN_STATES_AND_UTS = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

const OCCUPATIONS = [
  { id: "farmer", labelEn: "Farmer / Cultivator", labelHi: "कृषक / किसान" },
  { id: "student", labelEn: "Student / Youth", labelHi: "विद्यार्थी / छात्र" },
  { id: "homemaker", labelEn: "Homemaker / Caregiver", labelHi: "गृहिणी" },
  { id: "daily_wage_worker", labelEn: "Daily Wage / Construction Worker", labelHi: "दैनिक वेतनभोगी / श्रमिक" },
  { id: "self_employed", labelEn: "Small Business / Artisan / Self-Employed", labelHi: "लघु व्यवसायी / कारीगर" },
  { id: "senior_citizen", labelEn: "Senior Citizen / Retired", labelHi: "वरिष्ठ नागरिक / सेवानिवृत्त" },
  { id: "unemployed", labelEn: "Seeking Employment", labelHi: "रोजगार की तलाश में" },
  { id: "other", labelEn: "Other Occupation", labelHi: "अन्य व्यवसाय" },
];

export default function LoginPage() {
  const { language } = useI18n();
  const { loginWithProfile, switchProfile, loginAsGuest } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"register" | "demo">("register");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form fields
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [age, setAge] = useState<number | "">(35);
  const [gender, setGender] = useState("male");
  const [state, setState] = useState("Madhya Pradesh");
  const [district, setDistrict] = useState("Sehore");
  const [occupation, setOccupation] = useState("farmer");
  const [landHoldingAcres, setLandHoldingAcres] = useState<number | "">(2.5);
  const [annualIncome, setAnnualIncome] = useState<number | "">(95000);
  const [category, setCategory] = useState("OBC");
  const [residenceType, setResidenceType] = useState("rural");
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([
    "aadhaar_card",
    "bank_passbook",
    "land_record",
  ]);

  const toggleDocument = (docId: string) => {
    setSelectedDocuments((prev) =>
      prev.includes(docId) ? prev.filter((d) => d !== docId) : [...prev, docId]
    );
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg(language === "hi" ? "कृपया अपना पूरा नाम दर्ज करें।" : "Please enter your full name.");
      return;
    }
    if (!phoneNumber.trim()) {
      setErrorMsg(language === "hi" ? "कृपया अपना मोबाइल नंबर दर्ज करें।" : "Please enter your mobile number.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/citizen/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName.trim(),
          phone: phoneNumber.trim(),
          age: age ? Number(age) : undefined,
          gender,
          state,
          district: district.trim(),
          occupation,
          landHoldingAcres: occupation === "farmer" && landHoldingAcres !== "" ? Number(landHoldingAcres) : undefined,
          annualIncome: annualIncome !== "" ? Number(annualIncome) : undefined,
          category,
          residenceType,
          documents: selectedDocuments,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create profile");
      }

      loginWithProfile(data.user, data.profile);
      router.push("/dashboard");
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectDemoPersona = async (profileId: string) => {
    setSubmitting(true);
    await switchProfile(profileId);
    router.push("/dashboard");
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
      {/* Title & Philosophy */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 text-xs font-bold shadow-xs">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span>
            {language === "hi"
              ? "100% संप्रभु गोपनीयता — शून्य पासवर्ड या बायोमेट्रिक भंडारण"
              : "Zero-Credential Sovereignty — No Passwords or Biometrics Stored"}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {language === "hi" ? "नागरिक प्रोफ़ाइल पंजीकरण" : "Citizen Profile Registration"}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
          {language === "hi"
            ? "अपनी जानकारी दर्ज करें ताकि सहायक का नियम-इंजन आपके लिए सभी 100+ केंद्रीय एवं राज्य योजनाओं का तत्काल पात्रता मूल्यांकन कर सके।"
            : "Enter your facts once. SAHAYAK’s deterministic rules engine instantly evaluates 100+ Central and State welfare schemes for you."}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center">
        <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 flex space-x-1">
          <button
            onClick={() => setActiveTab("register")}
            className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === "register"
                ? "bg-white dark:bg-[#111827] text-sky-700 dark:text-sky-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {language === "hi" ? "मेरी नई प्रोफ़ाइल बनाएं" : "Create My Custom Profile"}
          </button>
          <button
            onClick={() => setActiveTab("demo")}
            className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === "demo"
                ? "bg-white dark:bg-[#111827] text-teal-700 dark:text-teal-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {language === "hi" ? "डेमो नागरिक चुनें" : "Select Sample Persona"}
          </button>
        </div>
      </div>

      {/* Main Registration Form */}
      {activeTab === "register" && (
        <form
          onSubmit={handleRegister}
          className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6"
        >
          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Basic Identity */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center space-x-2">
              <UserCheck className="w-4 h-4 text-sky-600" />
              <span>{language === "hi" ? "1. व्यक्तिगत पहचान विवरण" : "1. Personal Identity"}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "पूरा नाम *" : "Full Name *"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === "hi" ? "उदा. रमेश कुमार शर्मा" : "e.g. Ramesh Kumar Sharma"}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "मोबाइल नंबर *" : "Mobile Number *"}
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 text-xs bg-slate-100 dark:bg-slate-800 border border-r-0 border-slate-200 dark:border-slate-700 rounded-l-xl text-slate-600 dark:text-slate-300 font-mono">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                    className="w-full px-3.5 py-2 text-xs rounded-r-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "आयु (वर्ष)" : "Age (Years)"}
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "लिंग" : "Gender"}
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="male">{language === "hi" ? "पुरुष" : "Male"}</option>
                  <option value="female">{language === "hi" ? "महिला" : "Female"}</option>
                  <option value="other">{language === "hi" ? "अन्य" : "Other"}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Geographic Residence */}
          <div className="space-y-4 pt-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center space-x-2">
              <Building2 className="w-4 h-4 text-teal-600" />
              <span>{language === "hi" ? "2. निवास एवं स्थान विवरण" : "2. Domicile & Location"}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "राज्य / केंद्रशासित प्रदेश" : "State / Union Territory"}
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {INDIAN_STATES_AND_UTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "जिला" : "District"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sehore, Bhopal, Jaipur"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "क्षेत्र प्रकार" : "Residence Type"}
                </label>
                <select
                  value={residenceType}
                  onChange={(e) => setResidenceType(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="rural">{language === "hi" ? "ग्रामीण (Rural)" : "Rural"}</option>
                  <option value="urban">{language === "hi" ? "शहरी (Urban)" : "Urban"}</option>
                  <option value="semi_urban">{language === "hi" ? "अर्ध-शहरी (Semi-Urban)" : "Semi-Urban"}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Occupation & Socio-Economic Facts */}
          <div className="space-y-4 pt-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center space-x-2">
              <Wheat className="w-4 h-4 text-amber-600" />
              <span>{language === "hi" ? "3. आजीविका एवं आर्थिक विवरण" : "3. Occupation & Economic Facts"}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "मुख्य व्यवसाय / कार्य" : "Primary Occupation"}
                </label>
                <select
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {OCCUPATIONS.map((occ) => (
                    <option key={occ.id} value={occ.id}>
                      {language === "hi" ? occ.labelHi : occ.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "अनुमानित वार्षिक पारिवारिक आय (₹)" : "Annual Household Income (₹)"}
                </label>
                <input
                  type="number"
                  placeholder="e.g. 95000"
                  value={annualIncome}
                  onChange={(e) => setAnnualIncome(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
                />
              </div>

              {occupation === "farmer" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {language === "hi" ? "कृषि योग्य भूमि (एकड़ में)" : "Cultivable Land Holding (Acres)"}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 2.5"
                    value={landHoldingAcres}
                    onChange={(e) => setLandHoldingAcres(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "hi" ? "सामाजिक श्रेणी / वर्ग" : "Social Category"}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="General">General / सामान्य</option>
                  <option value="OBC">OBC / अन्य पिछड़ा वर्ग</option>
                  <option value="SC">SC / अनुसूचित जाति</option>
                  <option value="ST">ST / अनुसूचित जनजाति</option>
                  <option value="EWS">EWS / आर्थिक रूप से कमजोर</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 4: Available Documents Checklist */}
          <div className="space-y-3 pt-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center space-x-2">
              <FolderLock className="w-4 h-4 text-purple-600" />
              <span>{language === "hi" ? "4. आपके पास उपलब्ध दस्तावेज़" : "4. Supporting Documents You Possess"}</span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {language === "hi"
                ? "जो दस्तावेज़ आपके पास उपलब्ध हैं उन पर सही का निशान लगाएं ताकि हम पात्रता की पुष्टि कर सकें।"
                : "Select the documents you currently hold to pre-verify scheme application readiness."}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              {[
                { id: "aadhaar_card", label: "Aadhaar Card (आधार कार्ड)" },
                { id: "bank_passbook", label: "Bank Passbook (बैंक पासबुक)" },
                { id: "land_record", label: "Land Record / Khasra (खसरा खतौनी)" },
                { id: "income_certificate", label: "Income Certificate (आय प्रमाण)" },
                { id: "caste_certificate", label: "Caste Certificate (जाति प्रमाण)" },
                { id: "domicile_certificate", label: "Domicile / Niwas (निवास प्रमाण)" },
              ].map((doc) => {
                const isSelected = selectedDocuments.includes(doc.id);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => toggleDocument(doc.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center space-x-2 transition-all ${
                      isSelected
                        ? "bg-teal-50 dark:bg-teal-950/50 border-teal-500 text-teal-800 dark:text-teal-200"
                        : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                        isSelected ? "bg-teal-600 border-teal-600 text-white" : "border-slate-300 dark:border-slate-700"
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <span className="truncate">{doc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                loginAsGuest();
                router.push("/dashboard");
              }}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
            >
              {language === "hi" ? "अतिथि के रूप में जारी रखें" : "Continue as Guest"}
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-sky-600 via-teal-600 to-sky-700 hover:from-sky-500 hover:to-teal-500 text-white shadow-md shadow-sky-600/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {submitting ? (
                <span>{language === "hi" ? "प्रोफ़ाइल बनाई जा रही है..." : "Saving Profile..."}</span>
              ) : (
                <>
                  <span>{language === "hi" ? "प्रोफ़ाइल सहेजें एवं डैशबोर्ड खोलें" : "Save Profile & Open My Dashboard"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Demo Persona Selector */}
      {activeTab === "demo" && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {language === "hi" ? "पूर्व-सत्यापित डेमो नागरिक चुनें" : "Select Pre-Verified Sample Citizen"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === "hi"
                ? "विभिन्न श्रेणियों के नागरिकों के लिए योजनाओं का मूल्यांकन तुरंत देखने हेतु इनमें से कोई एक चुनें।"
                : "Explore how SAHAYAK calculates deterministic eligibility for different demographic archetypes."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {[
              {
                id: "prof_demo_citizen",
                name: "Ram Sevak Patel (राम सेवक पटेल)",
                role: "Small Farmer (2.5 Acres) • Sehore, MP",
                icon: Wheat,
                color: "border-emerald-200 dark:border-emerald-800 hover:border-emerald-400",
                schemes: "PM-KISAN, CM Kisan Kalyan, Solar Pump, Crop Loan",
              },
              {
                id: "prof_sunita_patel",
                name: "Sunita Patel (सुनीता पटेल)",
                role: "Rural Homemaker • Sehore, MP",
                icon: Users,
                color: "border-pink-200 dark:border-pink-800 hover:border-pink-400",
                schemes: "MP Ladli Behna, PMAY-G, Ayushman Bharat PM-JAY",
              },
            ].map((persona) => {
              const Icon = persona.icon;
              return (
                <div
                  key={persona.id}
                  className={`p-4 rounded-2xl border bg-slate-50 dark:bg-slate-900/60 ${persona.color} transition-all space-y-3 flex flex-col justify-between`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-teal-600 shadow-2xs">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-xs text-slate-900 dark:text-white">{persona.name}</h3>
                        <p className="text-[10px] text-slate-400">{persona.role}</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      <strong>Matched:</strong> {persona.schemes}
                    </p>
                  </div>

                  <button
                    onClick={() => handleSelectDemoPersona(persona.id)}
                    disabled={submitting}
                    className="w-full py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity"
                  >
                    {language === "hi" ? "इस प्रोफ़ाइल के रूप में देखें →" : "View As This Persona →"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
