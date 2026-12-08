"use client";

import { useMemo } from "react";

interface KeywordHighlightViewProps {
  jdText: string;
  hitKeywords: string[];
  missedKeywords: string[];
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function KeywordHighlightView({
  jdText,
  hitKeywords,
  missedKeywords,
}: KeywordHighlightViewProps) {
  const segments = useMemo(() => {
    const all = [
      ...hitKeywords.map((kw) => ({ kw, type: "hit" as const })),
      ...missedKeywords.map((kw) => ({ kw, type: "miss" as const })),
    ].sort((a, b) => b.kw.length - a.kw.length);

    if (all.length === 0 || !jdText.trim()) {
      return [{ text: jdText, type: "plain" as const }];
    }

    const pattern = new RegExp(
      `(${all.map((item) => escapeRegExp(item.kw)).join("|")})`,
      "gi"
    );
    const hitSet = new Set(hitKeywords.map((k) => k.toLowerCase()));
    const missSet = new Set(missedKeywords.map((k) => k.toLowerCase()));

    const parts = jdText.split(pattern);
    return parts
      .filter((p) => p.length > 0)
      .map((part) => {
        const lower = part.toLowerCase();
        if (hitSet.has(lower)) return { text: part, type: "hit" as const };
        if (missSet.has(lower)) return { text: part, type: "miss" as const };
        return { text: part, type: "plain" as const };
      });
  }, [jdText, hitKeywords, missedKeywords]);

  return (
    <div className="mt-5 border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Inline JD Keyword Scanner
        </h3>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Matched ({hitKeywords.length})
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
            <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
            Missed ({missedKeywords.length})
          </span>
        </div>
      </div>

      <div className="mt-2.5 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
        {segments.map((seg, idx) => {
          if (seg.type === "hit") {
            return (
              <mark
                key={idx}
                className="rounded bg-emerald-500/20 px-1 py-0.5 font-medium text-emerald-900 dark:text-emerald-200"
              >
                {seg.text}
              </mark>
            );
          }
          if (seg.type === "miss") {
            return (
              <mark
                key={idx}
                className="rounded bg-rose-500/20 px-1 py-0.5 font-medium text-rose-900 underline decoration-rose-500/60 decoration-dashed underline-offset-2 dark:text-rose-200"
              >
                {seg.text}
              </mark>
            );
          }
          return <span key={idx}>{seg.text}</span>;
        })}
      </div>
    </div>
  );
}
