"use client";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
export default function StaffSignIn() {
  const { language } = useI18n(); const hi = language === 'hi';
  const [key, setKey] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  return <section className="max-w-md mx-auto py-12 space-y-5"><h1 className="text-3xl font-semibold">{hi ? 'कर्मचारी प्रवेश' : 'Staff sign-in'}</h1><p className="text-slate-500">{hi ? 'अपने सर्वर व्यवस्थापक द्वारा दिया गया प्रवेश कोड डालें।' : 'Use the access key supplied by your server administrator.'}</p><form className="space-y-4" onSubmit={async e => { e.preventDefault(); setBusy(true); try { const r = await fetch('/api/auth/session', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key})}); const d = await r.json(); if (!r.ok) { setError(d.error); return; } window.location.href='/admin'; } catch {setError(hi ? 'संपर्क नहीं हो सका।' : 'Could not connect.');} finally {setBusy(false);} }}><label className="block">{hi ? 'प्रवेश कोड' : 'Access key'}<input type="password" required autoComplete="current-password" value={key} onChange={e => setKey(e.target.value)} className="mt-2 p-3 border border-slate-300 dark:border-slate-700 rounded-xl w-full bg-transparent"/></label><button disabled={busy} className="p-3 bg-teal-700 text-white rounded-xl w-full">{hi ? 'प्रवेश करें' : 'Sign in'}</button><p role="alert" className="text-sm text-rose-600">{error}</p></form></section>;
}
