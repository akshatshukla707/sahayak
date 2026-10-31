'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth/authContext';
import {
  BotMessageSquare,
  Send,
  Mic,
  MicOff,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  User,
  Volume2,
} from 'lucide-react';

export function HeroAssistant() {
  const { language, setLanguage } = useI18n();
  const { isGuest, user, profile } = useAuth();
  const router = useRouter();
  const isHi = language === 'hi';

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const suggestedPrompts = [
    {
      en: 'I have 2.5 acres land in Sehore, MP. What farmer benefits can I receive?',
      hi: 'सीहोर (म.प्र.) में मेरे पास 2.5 एकड़ जमीन है। मुझे कौन से किसान लाभ मिल सकते हैं?',
    },
    {
      en: 'Schemes for girl child college education and laptop award in MP',
      hi: 'मध्य प्रदेश में बेटियों की कॉलेज शिक्षा और लैपटॉप प्रोत्साहन योजनाएं',
    },
    {
      en: 'How can senior citizens aged 70+ get free Ayushman Bharat card?',
      hi: '70+ वर्ष के वरिष्ठ नागरिक मुफ्त आयुष्मान भारत कार्ड कैसे प्राप्त करें?',
    },
    {
      en: 'What are the required documents for MP Ladli Behna Yojana?',
      hi: 'म.प्र. लाड़ली बहना योजना के लिए कौन से दस्तावेज अनिवार्य हैं?',
    },
  ];

  // Initialize Speech Recognition if supported
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = isHi ? 'hi-IN' : 'en-IN';

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, [isHi]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert(isHi ? 'आपके ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है।' : 'Speech recognition not supported in this browser.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = isHi ? 'hi-IN' : 'en-IN';
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Speech recognition start failed:', err);
      }
    }
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input.trim();
    if (!textToSend || loading) return;

    setInput(textToSend);
    setLoading(true);
    setResponse(null);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          language,
          isGuest,
          profileId: isGuest ? 'GUEST' : (profile?.id || 'prof_demo_citizen'),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResponse(data.reply);
      } else {
        setResponse(
          isHi
            ? 'क्षमा करें, सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।'
            : 'Sorry, could not communicate with the assistant service. Please try again.'
        );
      }
    } catch (err) {
      console.error(err);
      setResponse(
        isHi
          ? 'क्षमा करें, उत्तर प्राप्त करने में समस्या हुई।'
          : 'Failed to retrieve response. Please check connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      // Clean markdown tags for natural speech
      const clean = text.replace(/[*#_`]/g, '');
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = isHi ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto rounded-3xl bg-white dark:bg-[#111827] border-2 border-sky-500/20 dark:border-sky-500/30 shadow-2xl shadow-sky-500/10 overflow-hidden text-left transition-all">
      {/* Assistant Header */}
      <div className="px-5 py-3.5 bg-gradient-to-r from-sky-500/10 via-teal-500/10 to-amber-500/10 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-600 text-white flex items-center justify-center shadow-xs">
            <BotMessageSquare className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                {isHi ? 'सहायक AI मित्र' : 'SAHAYAK Conversational AI'}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                <Sparkles className="w-2.5 h-2.5 mr-1 text-teal-500" />
                Live
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {isHi
                ? 'सरकारी गजट व सत्यापित नियमों से निर्देशित'
                : 'Directly grounded in official government gazettes'}
            </p>
          </div>
        </div>

        {/* Right side controls: Guest badge + Language toggle */}
        <div className="flex items-center space-x-2">
          {isGuest ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
              <User className="w-2.5 h-2.5 mr-1" />
              {isHi ? 'अतिथि सत्र' : 'Guest Session'}
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
              <ShieldCheck className="w-2.5 h-2.5 mr-1" />
              {user?.name || (isHi ? 'सत्यापित नागरिक' : 'Verified')}
            </span>
          )}

          {/* Quick Language Switcher */}
          <button
            onClick={() => setLanguage(isHi ? 'en' : 'hi')}
            className="px-2 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-xs"
            title={isHi ? 'Switch to English' : 'हिंदी में बदलें'}
          >
            {isHi ? 'English' : 'हिंदी'}
          </button>
        </div>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="px-5 pt-3.5 pb-2 bg-slate-50/60 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-800/60">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
          {isHi ? 'सुझाए गए प्रश्न (क्लिक करके पूछें):' : 'Suggested Questions (Click to Ask):'}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {suggestedPrompts.map((p, idx) => {
            const promptText = isHi ? p.hi : p.en;
            return (
              <button
                key={idx}
                onClick={() => handleSend(promptText)}
                className="text-[11px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-sky-400 dark:hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50/50 dark:hover:bg-sky-950/40 transition-all text-left shadow-xs"
              >
                {promptText}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live AI Response Area */}
      {response && (
        <div className="px-5 py-4 bg-gradient-to-b from-sky-50/40 to-white dark:from-slate-900/60 dark:to-[#111827] border-b border-slate-100 dark:border-slate-800 animate-fadeIn space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-700 dark:text-sky-400 flex items-center space-x-1">
              <BotMessageSquare className="w-3.5 h-3.5" />
              <span>{isHi ? 'सहायक का उत्तर' : 'Assistant Guidance'}</span>
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => speakText(response)}
                className="p-1 rounded-md text-slate-500 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors"
                title={isHi ? 'उत्तर सुनें' : 'Listen to response'}
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => router.push('/assistant')}
                className="text-[11px] font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center space-x-1"
              >
                <span>{isHi ? 'विस्तृत बातचीत करें' : 'Continue Full Chat'}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto pr-1">
            {response}
          </div>
        </div>
      )}

      {/* Input Bar */}
      <div className="p-3.5 flex items-center gap-2">
        {/* Voice Input Button */}
        <button
          onClick={toggleListening}
          className={`p-2.5 rounded-xl border transition-all shrink-0 ${
            isListening
              ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
          title={isListening ? (isHi ? 'रिकॉर्डिंग रोकें' : 'Stop Listening') : (isHi ? 'बोलकर पूछें' : 'Voice Input')}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        {/* Text Input */}
        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={
              isHi
                ? 'अपनी पात्रता, जमीन, आय या किसी योजना के बारे में पूछें...'
                : 'Ask about eligibility, land size, income, or any welfare scheme...'
            }
            className="w-full text-xs sm:text-sm px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
          />
        </div>

        {/* Send Button */}
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-sky-600/20 disabled:opacity-40 transition-all flex items-center space-x-1.5 shrink-0"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>{isHi ? 'पूछें' : 'Ask'}</span>
              <Send className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
