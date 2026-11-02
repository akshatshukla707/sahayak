"use client";

import React, { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import type { AssistantMessage } from "@/lib/assistant/ragEngine";
import { VoiceController } from "./VoiceController";
import { AnswerText } from "./AnswerText";
import { ArrowUp, Bot, Copy, RotateCcw, Volume2, X } from "lucide-react";

export function ChatInterface() {
  const { language, setLanguage } = useI18n();
  const { isGuest, profile } = useAuth();
  const hi = language === "hi";
  const key = `sahayak-chat-v2:${isGuest ? "guest" : profile?.id || "guest"}`;
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [loadedKey, setLoadedKey] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const welcome: AssistantMessage = {
    id: "welcome-v2",
    sender: "assistant",
    contentEn: "Hello. What kind of government support are you looking for? Tell me in your own words—healthcare, education, women and family support, housing, work, farming, or something else.",
    contentHi: "नमस्ते। आपको किस तरह की सरकारी सहायता चाहिए? अपने शब्दों में बताएं—स्वास्थ्य, शिक्षा, महिला एवं परिवार सहायता, आवास, रोजगार, खेती या कुछ और।",
    timestamp: new Date().toISOString(),
  };
  const starterOptions = [
    { en: "I need healthcare support", hi: "मुझे स्वास्थ्य सहायता चाहिए" },
    { en: "I am looking for student scholarships", hi: "मुझे छात्रवृत्ति चाहिए" },
    { en: "What support is available for women and families?", hi: "महिलाओं और परिवारों के लिए सहायता" },
    { en: "I need housing assistance", hi: "मुझे आवास सहायता चाहिए" },
    { en: "I am looking for work or skill support", hi: "मुझे रोजगार या कौशल सहायता चाहिए" },
  ];
  useEffect(() => {
    request.current?.abort();
    setLoading(false);
    setReady(false);
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || "[]");
      const restored = Array.isArray(saved) ? saved.filter(m => m && typeof m.contentEn === "string" && typeof m.contentHi === "string" && ['user','assistant'].includes(m.sender)).slice(0, 200) : [];
      setMessages(restored.length ? restored : [welcome]);
      setInput(sessionStorage.getItem("sahayak-chat-draft") || "");
      sessionStorage.removeItem("sahayak-chat-draft");
    } catch { setMessages([welcome]); }
    setLoadedKey(key);
    setReady(true);
    return () => { request.current?.abort(); window.speechSynthesis?.cancel(); };
  }, [key]);
  useEffect(() => {
    if (ready && loadedKey === key) { try { sessionStorage.setItem(key, JSON.stringify(messages)); } catch {} }
  }, [messages, ready, key, loadedKey]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "instant", block: "nearest" }); }, [messages, loading]);

  const send = async (retry = false, presetText?: string) => {
    const previous = retry ? messages.filter(m => !m.failed) : messages;
    const text = retry ? previous.findLast(m => m.sender === "user")?.contentEn || "" : presetText || input.trim();
    if (!text || loading || !ready) return;
    const history = retry ? previous.slice(0, -1) : previous;
    if (history.length >= 198) { setNotice(hi ? "कृपया नई बातचीत शुरू करें।" : "Please start a new conversation."); return; }
    const user: AssistantMessage = { id: crypto.randomUUID(), sender: "user", contentEn: text, contentHi: text, timestamp: new Date().toISOString() };
    const next = [...history, user];
    setMessages(next); setInput(""); setLoading(true); setNotice("");
    if (/in hindi|हिंदी में|हिन्दी में/i.test(text)) setLanguage("hi");
    const controller = new AbortController(); request.current = controller;
    try {
      const res = await fetch("/api/assistant/chat", { method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: text, language, isGuest, profileId: isGuest ? "GUEST" : profile?.id, history: history.map(m => ({ sender: m.sender, contentEn: m.contentEn })) }) });
      if (!res.ok) throw new Error("Unavailable");
      const answer = await res.json();
      if (typeof answer.contentEn !== 'string' || typeof answer.contentHi !== 'string') throw new Error("Invalid answer");
      setMessages([...next, answer]);
    } catch {
      if (!controller.signal.aborted) setMessages([...next, { id: crypto.randomUUID(), sender: "assistant", contentEn: "I couldn’t connect. Please try again.", contentHi: "संपर्क नहीं हो सका। कृपया फिर प्रयास करें।", timestamp: new Date().toISOString(), failed: true }]);
    } finally { if (!controller.signal.aborted) { setLoading(false); composer.current?.focus(); } }
  };
  const clear = () => { request.current?.abort(); setLoading(false); setMessages([welcome]); setInput(""); setNotice(""); window.speechSynthesis?.cancel(); sessionStorage.removeItem(key); composer.current?.focus(); };
  return <section aria-label={hi ? "सहायक से बातचीत" : "Conversation with SAHAYAK"} className="chat-shell flex flex-col min-w-0 overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-sm">
    <header className="flex items-center justify-between gap-3 p-4 sm:px-6 border-b border-slate-100 dark:border-slate-800">
      <div className="flex items-center gap-3 min-w-0"><div className="rounded-2xl bg-teal-700 p-3 text-white"><Bot size={22} /></div><div><h2 className="font-semibold text-lg">{hi ? "आपका सहायक" : "Your SAHAYAK"}</h2><p className="text-sm text-slate-500">{hi ? "सरल जवाब। आधिकारिक स्रोत।" : "Clear answers. Official source links."}</p></div></div>
      <button onClick={clear} className="shrink-0 flex items-center gap-2 rounded-xl p-2 sm:p-3 text-sm whitespace-nowrap hover:bg-slate-100 dark:hover:bg-slate-800"><RotateCcw size={16}/><span>{hi ? "नई बातचीत" : "New chat"}</span></button>
    </header>
    <div role="log" aria-live="polite" aria-busy={loading} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-7 space-y-7">
      {!messages.length && <div className="max-w-lg mx-auto py-12 sm:py-20 text-center space-y-4"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300"><Bot size={30}/></div><h3 className="text-2xl sm:text-3xl font-semibold tracking-tight">{hi ? "नमस्ते। हम कहाँ से शुरू करें?" : "Hello. Where shall we start?"}</h3><p className="text-base leading-7 text-slate-500 dark:text-slate-400">{hi ? "अपना सवाल अपने शब्दों में लिखें। मैं योजनाओं, दस्तावेज़ों और आवेदन प्रक्रिया को समझने में मदद करूँगा।" : "Ask in your own words. I can help you understand schemes, documents and how to apply."}</p></div>}
       {messages.map(m => { const user = m.sender === "user"; const text = hi ? m.contentHi : m.contentEn; return <article key={m.id} className={`message-enter min-w-0 ${user ? "ml-auto max-w-[90%] sm:max-w-[80%]" : "max-w-full"}`} aria-label={user ? (hi ? "आप" : "You") : "SAHAYAK"}>
         <div className={user ? "rounded-2xl bg-sky-700 text-white p-4 text-base" : "text-base text-slate-800 dark:text-slate-100"}><AnswerText text={text}/></div>
         {!user && messages.length === 1 && m.id === "welcome-v2" && <div className="mt-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4"><p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">{hi ? "किस विषय से शुरू करें?" : "Choose a starting point"}</p><div className="grid sm:grid-cols-2 gap-2">{starterOptions.map(option => <button key={option.en} type="button" onClick={() => send(false, hi ? option.hi : option.en)} className="text-left rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-3 text-sm text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-300">{hi ? option.hi : option.en}</button>)}</div></div>}
        {!user && <>
          {!!m.sources?.length && <div className="mt-5 flex flex-wrap gap-2">{m.sources.map((s,i) => <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="max-w-full break-words rounded-xl bg-teal-50 dark:bg-teal-950/50 px-3 py-2 text-sm text-teal-800 dark:text-teal-200 underline-offset-4 hover:underline">{s.title} ↗</a>)}</div>}
          <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-500"><button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2" onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied(m.id); } catch { setNotice(hi ? "कॉपी नहीं हो सका।" : "Could not copy."); } }}><Copy size={15}/>{copied === m.id ? (hi ? "कॉपी किया" : "Copied") : (hi ? "कॉपी करें" : "Copy")}</button><button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2" onClick={() => { if (!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = hi ? "hi-IN" : "en-IN"; window.speechSynthesis.speak(u); }}><Volume2 size={15}/>{hi ? "सुनें" : "Listen"}</button><button onClick={() => window.speechSynthesis?.cancel()} className="p-2 rounded-lg">{hi ? "रोकें" : "Stop"}</button>{m.failed && <button onClick={() => send(true)} className="p-2 text-sky-700 font-semibold">{hi ? "फिर प्रयास करें" : "Retry"}</button>}</div>
        </>}
      </article>; })}
      {loading && <p role="status" className="text-base text-slate-500 animate-pulse">{hi ? "संबंधित जानकारी खोज रहा हूँ…" : "Looking up relevant information…"}</p>}
      <div ref={end}/>
    </div>
    {notice && <p role="status" className="px-5 text-sm text-amber-700">{notice}</p>}
    <form onSubmit={e => { e.preventDefault(); send(); }} className="p-3 sm:p-5 border-t border-slate-100 dark:border-slate-800">
      <div className="flex items-end gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800 p-2 border border-slate-200 dark:border-slate-700">
        <VoiceController language={language} onTranscript={setInput}/>
        <textarea ref={composer} aria-label={hi ? "अपना सवाल लिखें" : "Your question"} value={input} maxLength={4000} rows={2} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} placeholder={hi ? "अपना सवाल लिखें…" : "Ask your question…"} className="min-w-0 flex-1 resize-none bg-transparent p-2 text-base leading-6 outline-none"/>
        <button type="submit" aria-label={hi ? "भेजें" : "Send message"} disabled={!input.trim() || loading || !ready} className="h-12 w-12 shrink-0 flex items-center justify-center rounded-xl bg-teal-700 text-white disabled:opacity-40 hover:bg-teal-600"><ArrowUp size={22}/></button>
      </div>
      <p className="text-xs text-slate-500 pt-3 text-center">{hi ? "निजी पहचान संख्या या पासवर्ड न भेजें। आवेदन से पहले आधिकारिक शर्तें जांचें।" : "Keep personal IDs and passwords private. Confirm current requirements before applying."}</p>
    </form>
  </section>;
}
