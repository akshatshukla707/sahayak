"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { ArrowUp, MessageCircle } from "lucide-react";

export function HeroAssistant() {
  const { language } = useI18n();
  const hi = language === "hi";
  const [question, setQuestion] = useState("");
  const router = useRouter();
  return <form onSubmit={e => { e.preventDefault(); if (!question.trim()) return; sessionStorage.setItem("sahayak-chat-draft", question.trim()); router.push("/assistant"); }} className="rounded-2xl bg-white dark:bg-slate-900 p-3 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-left">
    <label htmlFor="hero-question" className="flex items-center gap-2 text-sm font-medium px-2 pb-2"><MessageCircle size={18} className="text-teal-600"/>{hi ? "सहायक से पूछें" : "Ask SAHAYAK"}</label>
    <div className="flex items-center gap-2"><input id="hero-question" maxLength={4000} value={question} onChange={e => setQuestion(e.target.value)} placeholder={hi ? "आपको किस तरह की सहायता चाहिए?" : "What would you like help with?"} className="min-w-0 flex-1 bg-transparent p-2 text-base outline-none"/><button disabled={!question.trim()} aria-label={hi ? "बातचीत शुरू करें" : "Start conversation"} className="p-3 rounded-xl bg-teal-700 text-white disabled:opacity-40"><ArrowUp size={20}/></button></div>
  </form>;
}
