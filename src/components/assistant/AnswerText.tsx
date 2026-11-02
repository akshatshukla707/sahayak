import React from "react";

// Render text, emphasis and validated links without accepting HTML or executing markdown.
export function AnswerText({ text }: { text: string }) {
  return <div className="space-y-4 break-words [overflow-wrap:anywhere]">{text.split(/\n\s*\n/).map((paragraph, i) => <p key={i} className="whitespace-pre-line leading-7">{paragraph.split(/(https:\/\/[^\s]+|\*\*[^*]+\*\*)/g).map((part, j) => {
    if (part.startsWith("**")) return <strong key={j}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("https://")) {
      try { const url = new URL(part); if (/\.(gov\.in|nic\.in)$/.test(url.hostname)) return <a key={j} className="underline underline-offset-4 text-sky-700 dark:text-sky-300" href={url.href} target="_blank" rel="noopener noreferrer">{part}</a>; } catch {}
    }
    return <React.Fragment key={j}>{part}</React.Fragment>;
  })}</p>)}</div>;
}
