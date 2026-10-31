'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { SystemAnnouncement } from '@/lib/db/announcements';

export function NotificationBar() {
  const { language } = useI18n();
  const [announcements, setAnnouncements] = useState<SystemAnnouncement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    async function fetchAnnouncements() {
      try {
        const res = await fetch('/api/notifications/announcements');
        if (res.ok) {
          const data = await res.json();
          if (data.announcements && data.announcements.length > 0) {
            setAnnouncements(data.announcements);
          }
        }
      } catch (err) {
        console.error('Failed to load announcements:', err);
      }
    }
    fetchAnnouncements();
  }, []);

  // Cycle announcements automatically every 8 seconds if not expanded
  useEffect(() => {
    if (announcements.length <= 1 || isExpanded) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [announcements.length, isExpanded]);

  if (isDismissed || announcements.length === 0) return null;

  const current = announcements[currentIndex];
  const isHi = language === 'hi';

  const getPriorityBadge = (priority: SystemAnnouncement['priority']) => {
    switch (priority) {
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-rose-600 text-white animate-pulse">
            {isHi ? 'अति महत्वपूर्ण' : 'URGENT'}
          </span>
        );
      case 'IMPORTANT':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-500 text-slate-900">
            {isHi ? 'महत्वपूर्ण' : 'IMPORTANT'}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-600 text-white">
            {isHi ? 'सूचना' : 'NOTICE'}
          </span>
        );
    }
  };

  const getCategoryIcon = (category: SystemAnnouncement['category']) => {
    switch (category) {
      case 'DEADLINE':
        return '⏳';
      case 'RULE_CHANGE':
        return '⚖️';
      case 'NEW_SCHEME':
        return '✨';
      case 'VERIFICATION':
        return '🛡️';
      default:
        return '📢';
    }
  };

  return (
    <div className="bg-slate-900 text-white border-b border-slate-700/80 shadow-md relative z-40 transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2">
        <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
          {/* Main announcement ticker */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <span className="text-base select-none">{getCategoryIcon(current.category)}</span>
            {getPriorityBadge(current.priority)}
            <div className="truncate">
              <span className="font-semibold text-slate-200 mr-2">
                {isHi ? current.titleHi : current.titleEn}:
              </span>
              <span className="text-slate-300">
                {isHi ? current.messageHi : current.messageEn}
              </span>
            </div>
            {current.actionUrl && (
              <Link
                href={current.actionUrl}
                className="hidden md:inline-flex items-center font-medium text-emerald-400 hover:text-emerald-300 underline underline-offset-2 shrink-0 ml-1"
              >
                {isHi ? 'विवरण देखें →' : 'View Action →'}
              </Link>
            )}
          </div>

          {/* Controls: cycle, expand all, close */}
          <div className="flex items-center gap-2 shrink-0 text-slate-400">
            {announcements.length > 1 && (
              <span className="hidden sm:inline text-xs font-mono text-slate-400">
                {currentIndex + 1}/{announcements.length}
              </span>
            )}

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-2 py-1 hover:bg-slate-800 rounded text-xs text-slate-300 transition-colors flex items-center gap-1"
              title={isExpanded ? 'Collapse announcements' : 'View all announcements'}
            >
              <span>{isExpanded ? (isHi ? 'बंद करें' : 'Hide') : (isHi ? 'सभी सूचनाएं' : 'All Updates')}</span>
              <span className="text-[10px]">{isExpanded ? '▲' : '▼'}</span>
            </button>

            <button
              onClick={() => setIsDismissed(true)}
              className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss notification bar"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Expanded panel showing all active notices */}
        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-slate-800 space-y-2 pb-1 animate-fadeIn">
            <div className="flex items-center justify-between pb-1">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                {isHi ? 'सक्रिय सरकारी अधिसूचनाएं एवं समय-सीमाएं' : 'Active Statutory Notices & Deadlines'}
              </h4>
              <span className="text-[11px] text-slate-400">
                {isHi ? 'सत्यापित सरकारी पोर्टल से अद्यतन' : 'Synced from authoritative portals'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {announcements.map((ann, idx) => (
                <div
                  key={ann.id}
                  className={`p-2.5 rounded border ${
                    idx === currentIndex
                      ? 'bg-slate-800/90 border-emerald-500/50'
                      : 'bg-slate-800/40 border-slate-700/60'
                  } transition-all`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span>{getCategoryIcon(ann.category)}</span>
                      {getPriorityBadge(ann.priority)}
                      <span className="text-xs font-bold text-slate-200">
                        {isHi ? ann.titleHi : ann.titleEn}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      {new Date(ann.effectiveDate).toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mb-2">
                    {isHi ? ann.messageHi : ann.messageEn}
                  </p>
                  {ann.actionUrl && (
                    <Link
                      href={ann.actionUrl}
                      onClick={() => setIsExpanded(false)}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1"
                    >
                      {isHi ? 'सहायता या आवेदन पर जाएं →' : 'Proceed to guidance →'}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
