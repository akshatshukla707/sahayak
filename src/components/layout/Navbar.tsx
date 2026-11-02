"use client";
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth/authContext';
import { useI18n } from '@/lib/i18n';
import { LanguageToggle } from '../common/LanguageToggle';
import { ThemeToggle } from '../common/ThemeToggle';
import { NotificationBell } from '../common/NotificationBell';
import { Sparkles, Menu, X, UserRound, ChevronDown } from 'lucide-react';
export function Navbar() {
  const { language } = useI18n(); const hi = language === 'hi';
  const { isGuest, user, loginAsGuest, logoutAndClearSession } = useAuth();
  const [mobile, setMobile] = useState(false), [account, setAccount] = useState(false), [services, setServices] = useState(false), [scrolled, setScrolled] = useState(false);
  const [staff, setStaff] = useState<string | null>(null);
  const panel = useRef<HTMLDivElement>(null); const servicesPanel = useRef<HTMLDivElement>(null); const pathname = usePathname();
  useEffect(() => { fetch('/api/auth/session').then(r=>r.json()).then(d=>setStaff(d.role)).catch(()=>{}); }, [pathname]);
  useEffect(() => { setMobile(false); setAccount(false); setServices(false); }, [pathname]);
  useEffect(() => { const scroll = () => setScrolled(window.scrollY > 20); scroll(); window.addEventListener('scroll',scroll,{passive:true}); return () => window.removeEventListener('scroll',scroll); }, []);
  useEffect(() => { const close = (e: MouseEvent) => { if (!panel.current?.contains(e.target as Node)) setAccount(false); if (!servicesPanel.current?.contains(e.target as Node)) setServices(false); }; const escape = (e: KeyboardEvent) => { if(e.key==='Escape') {setAccount(false);setServices(false);setMobile(false);} }; document.addEventListener('click',close); document.addEventListener('keydown',escape); return () => {document.removeEventListener('click',close);document.removeEventListener('keydown',escape);}; },[]);
  const links = [{href:'/schemes',label:hi?'योजनाएं':'Schemes'},{href:'/assistant',label:hi?'सहायक से पूछें':'Ask SAHAYAK'},{href:'/documents',label:hi?'दस्तावेज़':'Documents'}];
  const serviceLinks = [{href:'/dashboard',label:hi?'डैशबोर्ड':'Dashboard'},{href:'/household',label:hi?'परिवार':'Household'},{href:'/applications',label:hi?'आवेदन':'Applications'},{href:'/profile',label:hi?'प्रोफ़ाइल और गोपनीयता':'Profile & privacy'},...(staff==='admin'?[{href:'/admin',label:hi?'व्यवस्थापक कार्यक्षेत्र':'Administrator workspace'}]:[])];
  const signOut = async () => { await logoutAndClearSession(); };
  return <header className={`sticky top-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-800 ${scrolled?'shadow-sm':''}`}>
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-2 ${scrolled?'py-3':'py-4'}`}>
      <Link href="/" className="flex items-center gap-2 shrink-0"><span className="h-10 w-10 rounded-2xl bg-teal-700 flex items-center justify-center text-white"><Sparkles size={21}/></span><span className="font-bold text-lg tracking-tight">SAHAYAK<span className="hidden md:block text-[11px] font-normal text-slate-500 tracking-normal">{hi?'सरकारी योजना सहायक':'Government Scheme Assistant'}</span></span></Link>
      <nav aria-label={hi?'मुख्य नेविगेशन':'Main navigation'} className="hidden lg:flex gap-1">{links.map(l=><Link key={l.href} href={l.href} aria-current={pathname===l.href?'page':undefined} className={`px-4 py-2 rounded-xl text-sm font-medium ${pathname===l.href?'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200':'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>{l.label}</Link>)}<div className="relative" ref={servicesPanel}><button aria-expanded={services} onClick={()=>setServices(!services)} className="px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">{hi?'सेवाएं':'Services'}⌄</button>{services&&<div className="absolute left-0 mt-3 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg p-2">{serviceLinks.map(l=><Link key={l.href} href={l.href} className="block p-3 rounded-xl text-sm hover:bg-slate-100 dark:hover:bg-slate-800">{l.label}</Link>)}</div>}</div></nav>
      <div className="flex items-center gap-1 sm:gap-2 min-w-0"><LanguageToggle/><div className="hidden sm:block"><ThemeToggle/></div>{!isGuest && <div className="hidden sm:block"><NotificationBell/></div>}
        <div className="relative" ref={panel}>{isGuest && !staff ? <Link href="/login" className="inline-flex items-center justify-center min-h-11 px-3 sm:px-4 rounded-xl bg-teal-700 text-white text-sm font-semibold whitespace-nowrap hover:bg-teal-600">{hi?'साइन इन':'Sign in'}</Link> : <button aria-expanded={account} aria-controls="account-panel" onClick={()=>setAccount(!account)} className="flex items-center gap-2 p-2 sm:px-3 min-h-11 rounded-xl bg-slate-100 dark:bg-slate-800"><UserRound size={18}/><span className="hidden sm:inline text-sm">{hi?'खाता':'Account'}</span><span className="sr-only sm:hidden">{hi?'खाता':'Account'}</span><ChevronDown size={14}/></button>}
          {account && <div id="account-panel" className="absolute right-0 mt-3 w-64 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg p-2 message-enter"><p className="p-3 text-sm font-semibold">{staff ? (hi?'कर्मचारी सत्र':'Staff session') : isGuest ? (hi?'अतिथि':'Guest') : user?.name}</p>{[{href:'/profile',label:hi?'खाता सेटिंग':'Account settings'},{href:'/dashboard',label:hi?'मेरा डैशबोर्ड':'My dashboard'},{href:'/household',label:hi?'परिवार':'Household'},{href:'/applications',label:hi?'आवेदन':'Applications'},...(staff==='admin'?[{href:'/admin',label:hi?'व्यवस्थापक कार्यक्षेत्र':'Administrator workspace'}]:[])].map(l=><Link key={l.href} href={l.href} className="block p-3 text-sm rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">{l.label}</Link>)}{!isGuest && <button onClick={()=>{loginAsGuest();setAccount(false);}} className="p-3 text-sm w-full text-left">{hi?'अतिथि के रूप में देखें':'Browse as guest'}</button>}<button onClick={signOut} className="p-3 text-sm w-full text-left text-rose-600">{hi?'सत्र साफ करें और बाहर निकलें':'Clear session & sign out'}</button></div>}
        </div><button className="lg:hidden p-2" onClick={()=>setMobile(!mobile)} aria-expanded={mobile} aria-label={hi?'मेनू':'Menu'}>{mobile?<X size={22}/>:<Menu size={22}/>}</button>
      </div>
    </div>{mobile && <nav className="lg:hidden px-4 pb-4 flex flex-col gap-1">{[...links,...serviceLinks].map(l=><Link key={l.href} href={l.href} className="p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">{l.label}</Link>)}{isGuest && !staff && <Link href="/login" className="p-3 rounded-xl font-semibold text-teal-700 dark:text-teal-300">{hi?'साइन इन':'Sign in'}</Link>}<ThemeToggle/></nav>}
  </header>;
}
