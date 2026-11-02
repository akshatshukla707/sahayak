"use client";
import { useI18n } from '@/lib/i18n';
import { Languages } from 'lucide-react';
export function LanguageToggle() {
  const {language,setLanguage}=useI18n();
  return <button onClick={()=>setLanguage(language==='hi'?'en':'hi')} aria-label={language==='hi'?'Switch to English':'हिंदी में बदलें'} className="flex items-center gap-1.5 min-h-11 px-2 sm:px-3 rounded-xl text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"><Languages size={16} className="hidden sm:block"/>{language==='hi'?'English':'हिंदी'}</button>;
}
