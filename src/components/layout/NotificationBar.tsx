"use client";
import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import type { SystemAnnouncement } from '@/lib/db/announcements';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
export function NotificationBar() {
  const {language}=useI18n();const hi=language==='hi';
  const [items,setItems]=useState<SystemAnnouncement[]>([]),[index,setIndex]=useState(0),[hidden,setHidden]=useState(false);
  useEffect(()=>{setHidden(sessionStorage.getItem('sahayak-notice-dismissed')==='true');fetch('/api/notifications/announcements').then(r=>r.json()).then(d=>setItems(d.announcements || [])).catch(()=>{});},[]);
  if(hidden || !items.length)return null;const item=items[index];
  return <aside aria-label={hi?'स्रोत अपडेट':'Source updates'} className="bg-slate-900 text-slate-100"><div className="max-w-7xl mx-auto px-4 py-2 flex gap-2 items-center text-sm"><p className="min-w-0 flex-1 truncate"><a href={item.actionUrl} target="_blank" rel="noopener noreferrer">{hi?item.titleHi:item.titleEn}: {hi?item.messageHi:item.messageEn}</a></p>{items.length>1&&<><button className="p-2" aria-label={hi?'पिछला अपडेट':'Previous update'} onClick={()=>setIndex((index-1+items.length)%items.length)}><ChevronLeft size={16}/></button><span>{index+1}/{items.length}</span><button className="p-2" aria-label={hi?'अगला अपडेट':'Next update'} onClick={()=>setIndex((index+1)%items.length)}><ChevronRight size={16}/></button></>}<button className="p-2" aria-label={hi?'बंद करें':'Dismiss'} onClick={()=>{setHidden(true);sessionStorage.setItem('sahayak-notice-dismissed','true');}}><X size={17}/></button></div></aside>;
}
