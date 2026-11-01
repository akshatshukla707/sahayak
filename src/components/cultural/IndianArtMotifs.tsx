import React from "react";

// Subtle Warli Folk Art Border (Geometric rhythm of community and harvest)
export function WarliBorder({ className = "" }: { className?: string }) {
  return (
    <div className={`w-full overflow-hidden opacity-40 dark:opacity-30 pointer-events-none select-none ${className}`}>
      <svg
        viewBox="0 0 1200 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-4 sm:h-5 text-amber-800 dark:text-amber-200"
      >
        <pattern id="warli-pattern" width="120" height="24" patternUnits="userSpaceOnUse">
          {/* Warli figures holding hands */}
          <circle cx="20" cy="5" r="2.5" fill="currentColor" />
          <polygon points="17,8 23,8 20,13" fill="currentColor" />
          <polygon points="20,13 16,19 24,19" fill="currentColor" />
          <line x1="17" y1="10" x2="10" y2="14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="23" y1="10" x2="30" y2="14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="18" y1="19" x2="16" y2="23" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="22" y1="19" x2="24" y2="23" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />

          <circle cx="40" cy="5" r="2.5" fill="currentColor" />
          <polygon points="37,8 43,8 40,13" fill="currentColor" />
          <polygon points="40,13 36,19 44,19" fill="currentColor" />
          <line x1="37" y1="10" x2="30" y2="14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="43" y1="10" x2="50" y2="14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="38" y1="19" x2="36" y2="23" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="42" y1="19" x2="44" y2="23" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />

          {/* Sun & Wheat Motif */}
          <circle cx="75" cy="12" r="4" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 1.5" />
          <path d="M75 5 L75 1 M75 19 L75 23 M68 12 L64 12 M82 12 L86 12" stroke="currentColor" strokeWidth="1" />

          {/* Plant / Grain sprout */}
          <path d="M100 22 C100 15, 95 10, 92 8 M100 18 C102 14, 107 11, 110 9 M100 23 L100 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </pattern>
        <rect width="100%" height="24" fill="url(#warli-pattern)" />
      </svg>
    </div>
  );
}

// Gond Art Sacred Tree Motif (Inspiration from Gond painting of MP)
export function GondTreeAccent({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`text-amber-700/30 dark:text-amber-400/20 pointer-events-none select-none ${className}`}
    >
      {/* Central stylized trunk */}
      <path
        d="M80 150 C78 120 74 95 80 70 C85 45 80 20 80 15"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Curving boughs with dotted foliage */}
      <path
        d="M78 105 C60 100 45 80 40 60 C38 50 48 48 55 55 C62 62 70 78 78 85"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M80 90 C100 85 115 70 120 50 C122 42 112 40 105 48 C98 56 90 70 82 78"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M79 65 C68 50 60 38 65 25 C68 18 78 22 79 35"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Gond decorative circles & fish/bird silhouette */}
      <circle cx="40" cy="55" r="4" fill="currentColor" />
      <circle cx="55" cy="45" r="3" fill="currentColor" />
      <circle cx="120" cy="46" r="4" fill="currentColor" />
      <circle cx="106" cy="38" r="3.5" fill="currentColor" />
      <circle cx="66" cy="22" r="3" fill="currentColor" />
      <circle cx="80" cy="12" r="3.5" fill="currentColor" />
      {/* Gentle leaf dashes */}
      <path
        d="M48 70 Q52 75 46 80 M110 65 Q115 70 108 76 M72 45 Q76 50 70 54"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Madhubani Lotus & Double Border Motif
export function MadhubaniRibbon({ className = "" }: { className?: string }) {
  return (
    <div className={`w-full overflow-hidden opacity-35 dark:opacity-25 pointer-events-none select-none ${className}`}>
      <svg
        viewBox="0 0 1000 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-3 text-terracotta-600 dark:text-amber-400"
      >
        <pattern id="madhubani-pattern" width="80" height="16" patternUnits="userSpaceOnUse">
          <line x1="0" y1="2" x2="80" y2="2" stroke="currentColor" strokeWidth="1" />
          <line x1="0" y1="14" x2="80" y2="14" stroke="currentColor" strokeWidth="1" />
          {/* Fish / Leaf petal weave */}
          <path d="M10 8 Q20 3 30 8 Q20 13 10 8 Z" stroke="currentColor" strokeWidth="1" fill="none" />
          <circle cx="20" cy="8" r="1.5" fill="currentColor" />
          <line x1="40" y1="3" x2="40" y2="13" stroke="currentColor" strokeWidth="1" />
          <line x1="36" y1="8" x2="44" y2="8" stroke="currentColor" strokeWidth="1" />
          <path d="M50 8 Q60 3 70 8 Q60 13 50 8 Z" stroke="currentColor" strokeWidth="1" fill="none" />
          <circle cx="60" cy="8" r="1.5" fill="currentColor" />
        </pattern>
        <rect width="100%" height="16" fill="url(#madhubani-pattern)" />
      </svg>
    </div>
  );
}

// Cultural Accent Badge for Section Header
export function HeritageTag({
  labelEn,
  labelHi,
  tradition,
}: {
  labelEn: string;
  labelHi?: string;
  tradition?: string;
}) {
  return (
    <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-950/5 dark:bg-amber-400/10 border border-amber-800/20 dark:border-amber-400/20 text-amber-900 dark:text-amber-200 text-xs font-semibold backdrop-blur-xs">
      <span className="w-2 h-2 rounded-full bg-amber-600 dark:bg-amber-400 animate-pulse"></span>
      <span className="font-bold tracking-wide uppercase text-[11px]">{labelEn}</span>
      {tradition && (
        <>
          <span className="text-amber-600/40 dark:text-amber-400/40">•</span>
          <span className="text-[10px] text-amber-800/80 dark:text-amber-300/80 font-medium">{tradition}</span>
        </>
      )}
    </div>
  );
}
