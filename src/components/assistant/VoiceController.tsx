"use client";

import React, { useState, useEffect } from "react";
import { Mic, MicOff, Volume2, VolumeX, AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface VoiceControllerProps {
  onTranscript: (text: string) => void;
  language: "en" | "hi";
}

export function VoiceController({ onTranscript, language }: VoiceControllerProps) {
  const { t } = useI18n();
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      setIsSupported(true);
      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.interimResults = true;
      recog.lang = language === "hi" ? "hi-IN" : "en-IN";

      recog.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join("");

        if (event.results[0].isFinal) {
          onTranscript(transcript);
          setIsListening(false);
        }
      };

      recog.onerror = (err: any) => {
        console.warn("Speech recognition error:", err);
        setIsListening(false);
      };

      recog.onend = () => {
        setIsListening(false);
      };

      setRecognition(recog);
    }
  }, [language, onTranscript]);

  const toggleListening = () => {
    if (!isSupported || !recognition) {
      alert("Speech recognition is not supported in this browser. Please type your query.");
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.lang = language === "hi" ? "hi-IN" : "en-IN";
      try {
        recognition.start();
        setIsListening(true);
      } catch (e) {
        console.error("Failed to start speech recognition:", e);
      }
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        type="button"
        onClick={toggleListening}
        className={`p-2.5 rounded-xl transition-all flex items-center justify-center ${
          isListening
            ? "bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/30"
            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-200 dark:hover:bg-slate-700"
        }`}
        title={isListening ? t.assistant.stopListening : t.assistant.speakTooltip}
      >
        {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
      </button>

      {isListening && (
        <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 animate-pulse">
          {t.assistant.listening}
        </span>
      )}
    </div>
  );
}
