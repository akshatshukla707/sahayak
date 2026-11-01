"use client";

import React, { useState, useRef, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { VoiceController } from "./VoiceController";
import { AssistantMessage } from "@/lib/assistant/ragEngine";
import { InlineQuestionWidget, WidgetQuestion } from "./InlineQuestionWidget";
import {
  Send,
  Bot,
  User,
  Sparkles,
  ExternalLink,
  Volume2,
  VolumeX,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

export function ChatInterface() {
  const { t, language } = useI18n();
  const { isGuest, profile } = useAuth();

  const getInitialMessage = (): AssistantMessage => {
    if (isGuest) {
      return {
        id: "initial_welcome_guest",
        sender: "assistant",
        contentEn: `Namaste! 🙏 Welcome to **SAHAYAK**. As a **Guest explorer**, you can discover welfare schemes freely without logging in or entering sensitive documents.

To help me find government schemes tailored to your exact situation, could you tell me:
1. 📍 **Which State or Union Territory do you live in?** (e.g. Madhya Pradesh, UP, Bihar, Maharashtra...)
2. 💼 **What is your occupation or current situation?** (Farmer, Student, Homemaker, Self-employed, Daily worker...)
3. 🎯 **What kind of government support are you looking for?** (Farming grants, Scholarships, Housing, Healthcare, Pension, Women welfare...)

*You can type your answer below or tap any of the quick suggestions!*`,
        contentHi: `नमस्ते! 🙏 **सहायक (SAHAYAK)** में आपका स्वागत है। एक **अतिथि (Guest)** के रूप में आप बिना किसी पूर्व-पंजीकरण या दस्तावेज़ के सभी कल्याणकारी योजनाओं की खोज कर सकते हैं।

आपके लिए सबसे उपयुक्त सरकारी योजनाएं खोजने हेतु कृपया बताएं:
1. 📍 **आप किस राज्य या केंद्र शासित प्रदेश में रहते हैं?** (जैसे मध्य प्रदेश, उत्तर प्रदेश, बिहार, राजस्थान...)
2. 💼 **आप क्या कार्य करते हैं?** (किसान, विद्यार्थी, गृहिणी, स्वरोजगार, दैनिक मजदूर, वरिष्ठ नागरिक...)
3. 🎯 **आपको किस प्रकार की सरकारी सहायता चाहिए?** (कृषि अनुदान, छात्रवृत्ति, पक्का आवास, स्वास्थ्य सुरक्षा, पेंशन...)

*आप नीचे सीधे लिख सकते हैं या त्वरित सुझावों पर क्लिक कर सकते हैं!*`,
        timestamp: new Date().toISOString(),
        sources: [
          {
            title: "SAHAYAK Multilingual Citizen Assistance Knowledge Base",
            url: "https://services.india.gov.in/",
            lastChecked: "2026-10-31",
          },
        ],
      };
    }

    return {
      id: "initial_welcome_user",
      sender: "assistant",
      contentEn: `Namaste, **${profile?.displayLabel || "Citizen"}**! I am SAHAYAK, your verified welfare assistant. Ask me about your scheme eligibility, required documents, or step-by-step application guidance.`,
      contentHi: `नमस्ते, **${profile?.displayLabel || "नागरिक"}**! मैं सहायक (SAHAYAK) हूँ — आपका सत्यापित योजना मार्गदर्शक। आप मुझसे अपनी पात्रता, आवश्यक कागज़ात या सरकारी योजनाओं में आवेदन प्रक्रिया के बारे में कोई भी प्रश्न पूछ सकते हैं।`,
      timestamp: new Date().toISOString(),
      sources: [
        {
          title: "SAHAYAK Multilingual GovTech Assistant Knowledge Base",
          url: "https://services.india.gov.in/",
          lastChecked: "2026-10-31",
        },
      ],
    };
  };

  const [messages, setMessages] = useState<AssistantMessage[]>([getInitialMessage()]);
  const [inputQuery, setInputQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);
  // Track which message IDs have had their inline questions answered
  const [answeredWidgets, setAnsweredWidgets] = useState<Record<string, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Update initial message if guest state changes
  useEffect(() => {
    setMessages([getInitialMessage()]);
  }, [isGuest, profile?.id, language]);

  // Adaptive inline questions triggered by context
  const ADAPTIVE_QUESTIONS: WidgetQuestion[] = [
    {
      id: "is_farmer",
      type: "yes_no",
      labelEn: "Are you currently a farmer or agricultural worker?",
      labelHi: "क्या आप वर्तमान में किसान या कृषि मजदूर हैं?",
    },
    {
      id: "age",
      type: "number",
      labelEn: "What is your age?",
      labelHi: "आपकी उम्र क्या है?",
      min: 18,
      max: 100,
      unit: "years",
    },
    {
      id: "annual_income",
      type: "range",
      labelEn: "What is your approximate annual household income?",
      labelHi: "आपके परिवार की अनुमानित वार्षिक आय कितनी है?",
      min: 0,
      max: 500000,
      step: 10000,
      unit: "₹",
    },
    {
      id: "gender",
      type: "radio",
      labelEn: "What is your gender?",
      labelHi: "आपका लिंग क्या है?",
      options: [
        { value: "male", valueEn: "Male", valueHi: "पुरुष" },
        { value: "female", valueEn: "Female", valueHi: "महिला" },
        { value: "other", valueEn: "Other", valueHi: "अन्य" },
      ],
    },
    {
      id: "state",
      type: "radio",
      labelEn: "Which state do you live in?",
      labelHi: "आप किस राज्य में रहते हैं?",
      options: [
        { value: "Madhya Pradesh", valueEn: "Madhya Pradesh", valueHi: "मध्य प्रदेश" },
        { value: "Uttar Pradesh", valueEn: "Uttar Pradesh", valueHi: "उत्तर प्रदेश" },
        { value: "Rajasthan", valueEn: "Rajasthan", valueHi: "राजस्थान" },
        { value: "Maharashtra", valueEn: "Maharashtra", valueHi: "महाराष्ट्र" },
        { value: "Other", valueEn: "Other State", valueHi: "अन्य राज्य" },
      ],
    },
  ];

  // Detect if a message needs inline questions
  const shouldShowWidgetForMsg = (msg: AssistantMessage): boolean => {
    if (msg.sender !== "assistant") return false;
    if (answeredWidgets[msg.id]) return false;
    const text = `${msg.contentEn} ${msg.contentHi}`.toLowerCase();
    return (
      text.includes("more information required") ||
      text.includes("missing") ||
      text.includes("जानकारी आवश्यक") ||
      text.includes("अधिक जानकारी") ||
      text.includes("need to know") ||
      text.includes("what is your")
    );
  };

  // Pick 2-3 relevant questions based on message content
  const getQuestionsForMsg = (msg: AssistantMessage): WidgetQuestion[] => {
    const text = `${msg.contentEn} ${msg.contentHi}`.toLowerCase();
    const selected: WidgetQuestion[] = [];

    if (text.includes("farmer") || text.includes("land") || text.includes("किसान")) {
      selected.push(ADAPTIVE_QUESTIONS.find((q) => q.id === "is_farmer")!);
    }
    if (text.includes("age") || text.includes("year") || text.includes("आयु") || text.includes("उम्र")) {
      selected.push(ADAPTIVE_QUESTIONS.find((q) => q.id === "age")!);
    }
    if (text.includes("income") || text.includes("आय")) {
      selected.push(ADAPTIVE_QUESTIONS.find((q) => q.id === "annual_income")!);
    }
    if (text.includes("gender") || text.includes("woman") || text.includes("female") || text.includes("महिला") || text.includes("लिंग")) {
      selected.push(ADAPTIVE_QUESTIONS.find((q) => q.id === "gender")!);
    }
    if (text.includes("state") || text.includes("राज्य")) {
      selected.push(ADAPTIVE_QUESTIONS.find((q) => q.id === "state")!);
    }

    // Default fallback: show first 2 general questions
    if (selected.length === 0) {
      return [ADAPTIVE_QUESTIONS[0], ADAPTIVE_QUESTIONS[1]];
    }
    return selected.slice(0, 3);
  };

  const handleWidgetSubmit = async (msgId: string, answers: Record<string, string | number | boolean>) => {
    setAnsweredWidgets((prev) => ({ ...prev, [msgId]: true }));

    // Build clear citizen response handling farmer negation cleanly
    let followUp = "";
    const isFarmerAns = answers["is_farmer"];
    const stateAns = answers["state"];

    if (isFarmerAns === false) {
      if (language === "hi") {
        followUp = stateAns
          ? `मैं किसान नहीं हूँ। मैं ${stateAns} में रहता हूँ। मेरे लिए कौन सी गैर-कृषि कल्याणकारी योजनाएं उपलब्ध हैं?`
          : `मैं किसान या कृषि मजदूर नहीं हूँ। मेरे लिए कौन सी अन्य सरकारी योजनाएं (जैसे स्वास्थ्य, शिक्षा, आवास, स्वरोजगार) उपलब्ध हैं?`;
      } else {
        followUp = stateAns
          ? `I am not a farmer or agricultural worker. I live in ${stateAns}. What non-agricultural schemes am I eligible for?`
          : `I am not a farmer or agricultural worker. What other government schemes (such as healthcare, housing, education, or skill training) are available for me?`;
      }
    } else if (isFarmerAns === true) {
      if (language === "hi") {
        followUp = stateAns
          ? `हाँ, मैं किसान हूँ और ${stateAns} में रहता हूँ। मेरे लिए कौन सी कृषि व कल्याणकारी योजनाएं हैं?`
          : `हाँ, मैं किसान / कृषि मजदूर हूँ। मेरे लिए कौन सी सरकारी योजनाएं उपलब्ध हैं?`;
      } else {
        followUp = stateAns
          ? `Yes, I am a farmer residing in ${stateAns}. What agriculture and welfare schemes are available for me?`
          : `Yes, I am a farmer. What schemes am I eligible for?`;
      }
    } else {
      const parts = Object.entries(answers).map(([k, v]) => `${k}: ${v}`);
      followUp = `Based on my answers (${parts.join(", ")}), what schemes am I eligible for?`;
    }

    await handleSend(followUp);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (queryToSend?: string) => {
    const text = queryToSend || inputQuery;
    if (!text.trim() || loading) return;

    const userMsg: AssistantMessage = {
      id: "usr_" + Date.now(),
      sender: "user",
      contentEn: text,
      contentHi: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: text,
          language,
          isGuest,
          profileId: isGuest ? "GUEST" : profile?.id,
        }),
      });

      if (res.ok) {
        const botMsg: AssistantMessage = await res.json();
        setMessages((prev) => [...prev, botMsg]);
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to fetch response");
      }
    } catch (e: any) {
      const errorMsg: AssistantMessage = {
        id: "err_" + Date.now(),
        sender: "assistant",
        contentEn: "I encountered a network issue communicating with the knowledge base. Please try again.",
        contentHi: "ज्ञानकोष से संपर्क करने में तकनीकी समस्या आई। कृपया पुनः प्रयास करें।",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (msgId: string, text: string) => {
    if (!("speechSynthesis" in window)) return;

    if (currentlySpeakingId === msgId) {
      window.speechSynthesis.cancel();
      setCurrentlySpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;

    utterance.onend = () => setCurrentlySpeakingId(null);
    utterance.onerror = () => setCurrentlySpeakingId(null);

    setCurrentlySpeakingId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-[650px] bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B111E]/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
              <span>{t.assistant.title}</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-ping" />
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.assistant.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === "user";
          const content = language === "hi" ? msg.contentHi : msg.contentEn;

          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-2.5 ${isUser ? "flex-row-reverse space-x-reverse" : ""}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isUser
                    ? "bg-sky-600 text-white"
                    : "bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-300 dark:border-teal-800"
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[82%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 shadow-xs ${
                  isUser
                    ? "bg-sky-600 text-white rounded-tr-none"
                    : "bg-slate-100 dark:bg-[#1E293B] text-slate-900 dark:text-slate-100 rounded-tl-none border border-slate-200/80 dark:border-slate-700/80"
                }`}
              >
                <div className="whitespace-pre-line">{content}</div>

                {/* Inline Question Widget for adaptive profiling */}
                {!isUser && shouldShowWidgetForMsg(msg) && (
                  <InlineQuestionWidget
                    questions={getQuestionsForMsg(msg)}
                    language={language}
                    onSubmit={(answers) => handleWidgetSubmit(msg.id, answers)}
                    onSkip={() => setAnsweredWidgets((prev) => ({ ...prev, [msg.id]: true }))}
                  />
                )}

                {/* Read Aloud button for Bot Message */}
                {!isUser && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 flex items-center justify-between flex-wrap gap-2">
                    <button
                      onClick={() => handleSpeak(msg.id, content)}
                      className="flex items-center space-x-1 text-[11px] text-sky-600 dark:text-sky-400 hover:underline font-semibold"
                    >
                      {currentlySpeakingId === msg.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                          <span className="text-rose-500">{t.common.stopReading}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{t.common.readAloud}</span>
                        </>
                      )}
                    </button>

                    {/* Sources Citations */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="flex items-center space-x-1 text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold">{t.assistant.sourceCitation}</span>
                        <a
                          href={msg.sources[0].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline text-teal-600 dark:text-teal-400 inline-flex items-center"
                        >
                          <span>{msg.sources[0].title.slice(0, 32)}...</span>
                          <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Suggested Action Pills */}
                {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.suggestedActions.map((act, i) => (
                      <Link
                        key={i}
                        href={act.url}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-navy-900 text-sky-600 dark:text-sky-300 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-950 transition-colors"
                      >
                        <span>{language === "hi" ? act.labelHi : act.labelEn}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    ))}
                  </div>
                )}

                {/* Escalation Warning */}
                {msg.escalationRequired && (
                  <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200 flex items-start space-x-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{t.assistant.escalateHuman}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 pl-10">
            <div className="w-2 h-2 rounded-full bg-sky-500 animate-bounce" />
            <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.2s]" />
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.4s]" />
            <span>Consulting official verified scheme rules...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Questions */}
      <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B111E]/40 flex items-center space-x-2 overflow-x-auto text-xs">
        <span className="text-[10px] uppercase font-bold text-slate-400 shrink-0">
          {t.assistant.quickQuestions}
        </span>
        {isGuest ? (
          <>
            <button
              onClick={() => handleSend(language === "hi" ? "मैं मध्य प्रदेश से हूँ" : "I am from Madhya Pradesh")}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400 whitespace-nowrap text-[11px]"
            >
              📍 {language === "hi" ? "मध्य प्रदेश" : "Madhya Pradesh"}
            </button>
            <button
              onClick={() => handleSend(language === "hi" ? "मैं किसान हूँ, मेरे पास कृषि भूमि है" : "I am a farmer with agricultural land")}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400 whitespace-nowrap text-[11px]"
            >
              🌾 {language === "hi" ? "किसान (कृषि योजनाएं)" : "Farmer (Agriculture)"}
            </button>
            <button
              onClick={() => handleSend(language === "hi" ? "मैं कॉलेज छात्र हूँ, छात्रवृत्ति चाहिए" : "I am a college student looking for scholarship")}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400 whitespace-nowrap text-[11px]"
            >
              🎓 {language === "hi" ? "छात्र (छात्रवृत्ति)" : "Student (Scholarships)"}
            </button>
            <button
              onClick={() => handleSend(language === "hi" ? "महिलाओं के लिए कौन सी योजनाएं हैं?" : "What welfare schemes are available for women?")}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400 whitespace-nowrap text-[11px]"
            >
              👩 {language === "hi" ? "महिला कल्याण (लाड़ली बहना)" : "Women (Ladli Behna)"}
            </button>
            <button
              onClick={() => handleSend(language === "hi" ? "मुझे पक्का मकान चाहिए (पीएम आवास योजना)" : "I need housing assistance (PMAY-G)")}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400 whitespace-nowrap text-[11px]"
            >
              🏠 {language === "hi" ? "आवास (पीएमएवाई)" : "Housing (PMAY)"}
            </button>
            <button
              onClick={() => handleSend(language === "hi" ? "मुफ्त आयुष्मान स्वास्थ्य कार्ड कैसे बनवाएं?" : "How to get free Ayushman Bharat card?")}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400 whitespace-nowrap text-[11px]"
            >
              🩺 {language === "hi" ? "आयुष्मान कार्ड" : "Ayushman Card"}
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => handleSend(t.assistant.q1)}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400 whitespace-nowrap text-[11px]"
            >
              {t.assistant.q1}
            </button>
            <button
              onClick={() => handleSend(t.assistant.q2)}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400 whitespace-nowrap text-[11px]"
            >
              {t.assistant.q2}
            </button>
            <button
              onClick={() => handleSend(t.assistant.q3)}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400 whitespace-nowrap text-[11px]"
            >
              {t.assistant.q3}
            </button>
          </>
        )}
      </div>

      {/* Input Bar */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          <VoiceController
            language={language}
            onTranscript={(transcribedText) => {
              setInputQuery(transcribedText);
            }}
          />

          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={t.assistant.placeholder}
            className="flex-1 px-4 py-2.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
          />

          <button
            type="submit"
            disabled={!inputQuery.trim() || loading}
            className="p-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white transition-all shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
