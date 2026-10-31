'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth/authContext';
import {
  ArrowLeft,
  BotMessageSquare,
  Send,
  ExternalLink,
  BookOpen,
  HelpCircle,
  AlertCircle,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

// —————— Field guide data for common confusing form fields ——————
const FORM_FIELD_GUIDES: Record<string, {
  fieldName: string;
  fieldNameHi: string;
  explanation: string;
  explanationHi: string;
  example?: string;
  commonError?: string;
}[]> = {
  generic: [
    {
      fieldName: 'Khasra / Survey Number',
      fieldNameHi: 'खसरा / सर्वेक्षण संख्या',
      explanation: 'A unique number assigned to a land parcel in rural areas by the revenue department. Found in your land record (Bhu-Abhilekh / Jamabandi). In MP, check mpbhulekh.gov.in.',
      explanationHi: 'ग्रामीण क्षेत्रों में राजस्व विभाग द्वारा भूखंड को दिया गया विशिष्ट नंबर। भू-अभिलेख/जमाबंदी में मिलेगा। म.प्र. में mpbhulekh.gov.in जाँचें।',
      example: 'e.g. 245/2 or simply 245',
      commonError: 'Do not confuse with Khata/Khatauni number which refers to the account, not the field.',
    },
    {
      fieldName: 'Aadhaar Seeding / NPCI Mapping',
      fieldNameHi: 'आधार सीडिंग / एनपीसीआई मैपिंग',
      explanation: 'Linking your Aadhaar number to your bank account via the NPCI mapper so that Direct Benefit Transfers (DBT) reach you. Do this at your bank branch or via net banking.',
      explanationHi: 'एनपीसीआई मैपर के माध्यम से अपने बैंक खाते से आधार नंबर जोड़ना ताकि डीबीटी भुगतान मिले। बैंक शाखा या नेट बैंकिंग से करें।',
      example: 'Check status at npci.org.in → Aadhaar Mapper',
      commonError: 'If you changed your bank account recently, re-link Aadhaar at the new bank.',
    },
    {
      fieldName: 'Domicile / Mool Niwas Certificate',
      fieldNameHi: 'अधिवास / मूल निवास प्रमाण-पत्र',
      explanation: 'Proof that you have lived in the state for a specified period (varies by scheme, usually 5-15 years). Issued by tehsildar/SDM. Valid for most state schemes.',
      explanationHi: 'प्रमाण कि आप राज्य में एक निश्चित समय से रह रहे हैं (योजना के अनुसार 5-15 साल)। तहसीलदार/एसडीएम द्वारा जारी। अधिकांश राज्य योजनाओं के लिए आवश्यक।',
      example: 'Issued on stamp paper by tehsildar within your district',
      commonError: 'Some schemes require residence of minimum 15 years — check the specific rule.',
    },
    {
      fieldName: 'Income Certificate (Aay Praman-Patra)',
      fieldNameHi: 'आय प्रमाण-पत्र (आय प्रमाण-पत्र)',
      explanation: 'Official certificate issued by tehsildar/competent authority certifying annual family income. Income limit thresholds differ per scheme. Submit one issued within last 1 year.',
      explanationHi: 'तहसीलदार/सक्षम प्राधिकारी द्वारा जारी वार्षिक पारिवारिक आय का प्रमाण-पत्र। प्रत्येक योजना में सीमा अलग है। पिछले 1 वर्ष में जारी प्रमाण-पत्र जमा करें।',
      example: 'Annual family income below ₹1,00,000 for most SC/ST schemes',
      commonError: 'Joint family income is sometimes calculated — clarify with the issuing authority.',
    },
    {
      fieldName: 'BPL / Ration Card Number',
      fieldNameHi: 'बीपीएल / राशन कार्ड नंबर',
      explanation: 'Below Poverty Line (BPL) card number from your ration card. The 12-digit number is at the top of the card. Required for many food and subsidy schemes.',
      explanationHi: 'राशन कार्ड पर दिया गया 12 अंकों का बीपीएल नंबर। कई खाद्य और सब्सिडी योजनाओं के लिए आवश्यक।',
      example: 'MP: 10-digit NRC e.g. 1234567890',
      commonError: 'NFSA AAY, PHH, and BPL are different categories — confirm your exact card type.',
    },
  ],
};

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const STAGE_PROMPTS = [
  { en: 'What documents do I need?', hi: 'मुझे कौन से दस्तावेज़ चाहिए?' },
  { en: 'How do I fill the application form?', hi: 'आवेदन फॉर्म कैसे भरें?' },
  { en: 'What is the Khasra number field?', hi: 'खसरा नंबर फील्ड क्या है?' },
  { en: 'Where do I submit the application?', hi: 'आवेदन कहाँ जमा करें?' },
  { en: 'How long does approval take?', hi: 'स्वीकृति में कितना समय लगता है?' },
  { en: 'What are common rejection reasons?', hi: 'आवेदन अस्वीकृति के सामान्य कारण?' },
];

export default function SchemeAssistantPage() {
  const params = useParams();
  const { language } = useI18n();
  const { isGuest } = useAuth();
  const isHi = language === 'hi';

  const [scheme, setScheme] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [activeGuide, setActiveGuide] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadScheme() {
      try {
        const res = await fetch(`/api/schemes/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setScheme(data.scheme);
          // Add the welcome message
          const name = isHi ? data.scheme?.nameHi : data.scheme?.nameEn;
          setMessages([{
            id: 'welcome',
            role: 'assistant',
            content: isHi
              ? `नमस्ते! मैं **${name}** के लिए आपका समर्पित सहायक हूँ। आवेदन प्रक्रिया, आवश्यक दस्तावेज़, फॉर्म के क्षेत्रों की व्याख्या, या आधिकारिक पोर्टल के बारे में कोई भी सवाल पूछें।`
              : `Hello! I'm the dedicated assistant for **${name}**. Ask me anything about the application process, required documents, confusing form fields, or the official portal link.`,
            timestamp: new Date(),
          }]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadScheme();
  }, [params.id, isHi]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const userText = text || input.trim();
    if (!userText) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          language,
          schemeContext: scheme
            ? { id: scheme.id, nameEn: scheme.nameEn, nameHi: scheme.nameHi, category: scheme.category }
            : undefined,
          isGuest,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply || (isHi ? 'माफ़ करें, कोई उत्तर नहीं मिला।' : 'Sorry, no response received.'),
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: isHi
            ? '⚠️ सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।'
            : '⚠️ Could not reach the server. Please try again.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const guides = FORM_FIELD_GUIDES.generic;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw className="w-6 h-6 animate-spin text-sky-500" />
      </div>
    );
  }

  const schemeName = scheme ? (isHi ? scheme.nameHi : scheme.nameEn) : String(params.id);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link
          href={`/schemes/${params.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white mt-1"
        >
          <ArrowLeft className="w-4 h-4" />
          {isHi ? 'वापस' : 'Back'}
        </Link>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BotMessageSquare className="w-5 h-5 text-teal-500" />
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {isHi ? 'योजना सहायक' : 'Scheme Application Assistant'}
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            {isHi ? 'सन्दर्भ: ' : 'Context: '}<span className="font-semibold text-slate-700 dark:text-slate-300">{schemeName}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chat column */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          {/* Quick prompt chips */}
          <div className="flex flex-wrap gap-2">
            {STAGE_PROMPTS.map((p, i) => (
              <button
                key={i}
                onClick={() => handleSend(isHi ? p.hi : p.en)}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors"
              >
                {isHi ? p.hi : p.en}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col h-[440px]">
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-sky-600 text-white rounded-br-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-md'
                    }`}
                    dangerouslySetInnerHTML={{
                      __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                    }}
                  />
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-bl-md px-4 py-2.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 p-3 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder={isHi ? 'अपना प्रश्न लिखें...' : 'Type your question...'}
                className="flex-1 text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || sending}
                className="p-2 rounded-xl bg-sky-600 text-white disabled:opacity-40 hover:bg-sky-500 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Official portal link */}
          {scheme?.officialApplicationUrl && (
            <a
              href={scheme.officialApplicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
            >
              <div>
                <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  {isHi ? 'आधिकारिक पोर्टल पर आवेदन करें' : 'Apply on Official Portal'}
                </p>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {isHi ? 'सरकारी पोर्टल पर पुनर्निर्देशित किया जाएगा' : 'You will be redirected to the government portal'}
                </p>
              </div>
              <ExternalLink className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            </a>
          )}
        </div>

        {/* Right sidebar: Field guides */}
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'फॉर्म फील्ड गाइड' : 'Form Field Guide'}
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              {isHi ? 'भ्रामक फॉर्म फील्ड को क्लिक करें और जानें' : 'Click a confusing form field to understand it'}
            </p>
            <div className="space-y-2">
              {guides.map((guide, i) => (
                <div key={i} className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <button
                    className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    onClick={() => setActiveGuide(activeGuide === guide.fieldName ? null : guide.fieldName)}
                  >
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isHi ? guide.fieldNameHi : guide.fieldName}
                    </span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform ${activeGuide === guide.fieldName ? 'rotate-90' : ''}`}
                    />
                  </button>
                  {activeGuide === guide.fieldName && (
                    <div className="px-3 pb-3 space-y-2 border-t border-slate-100 dark:border-slate-800 pt-2">
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isHi ? guide.explanationHi : guide.explanation}
                      </p>
                      {guide.example && (
                        <p className="text-[11px] font-mono text-slate-500 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded">
                          {guide.example}
                        </p>
                      )}
                      {guide.commonError && (
                        <div className="flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{guide.commonError}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Help tip box */}
          <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/50">
            <div className="flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-sky-500 mt-0.5 shrink-0" />
              <div className="text-xs text-sky-800 dark:text-sky-300 space-y-1">
                <p className="font-semibold">
                  {isHi ? 'याद रखें' : 'Remember'}
                </p>
                <p className="text-sky-700 dark:text-sky-400">
                  {isHi
                    ? 'SAHAYAK एक मार्गदर्शन मंच है। अंतिम पात्रता निर्णय और आवेदन आधिकारिक सरकारी पोर्टल पर करें।'
                    : 'SAHAYAK is a guidance platform. Final eligibility decisions and submissions must be made on the official government portal.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
