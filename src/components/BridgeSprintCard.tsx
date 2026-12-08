"use client";

import { useState } from "react";
import type { SprintInterviewResponse } from "@/lib/types";

interface BridgeSprintCardProps {
  data: SprintInterviewResponse | null;
  loading: boolean;
  checkedDays: number[];
  onToggleDay: (dayIndex: number) => void;
  onRunDemo: () => void;
  onRetry: () => void;
  onUseTemplate: () => void;
  resumeSampleLine?: string;
}

export function BridgeSprintCard({
  data,
  loading,
  checkedDays,
  onToggleDay,
  onRunDemo,
  onRetry,
  onUseTemplate,
  resumeSampleLine,
}: BridgeSprintCardProps) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  async function handleCopy(text: string, idx: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    } catch {
      // Clipboard API unavailable
    }
  }

  if (!loading && !data) {
    return (
      <section
        id="sprint-section"
        data-testid="sprint-card"
        aria-labelledby="sprint-heading"
        className="glass-card scroll-mt-20 p-6 shadow-sm sm:p-7"
      >
        <h2
          id="sprint-heading"
          className="text-lg font-bold text-slate-900 dark:text-white"
        >
          3. Your 7-day plan &amp; Resume Upgrades
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          One focused micro-project and 3 resume bullet rewrites to close your top missing skill.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-900/50">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Run an analysis or click the demo button to generate your 7-day plan.
          </p>
          <button
            type="button"
            onClick={onRunDemo}
            aria-label="Run demo to see your 7-day plan"
            className="gradient-bg rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
          >
            Run demo to see this
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="sprint-section"
      data-testid="sprint-card"
      aria-labelledby="sprint-heading"
      className="glass-card scroll-mt-20 p-6 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2
            id="sprint-heading"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            3. Your 7-day plan &amp; Resume Upgrades
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Check off each day as you build proof for your #1 missing skill.
          </p>
        </div>

        {data && (
          <span
            className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${
              data.source === "llm"
                ? "border border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300"
                : "border border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-200"
            }`}
          >
            {data.source === "llm"
              ? data.cached
                ? "AI · Cached"
                : "AI · Gemini"
              : "Template mode"}
          </span>
        )}
      </div>

      {data?.source === "fallback" && (
        <div
          role="status"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-900 dark:text-amber-200"
        >
          <span>Template mode active ({data.warning ?? "AI unavailable"}).</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRetry}
              aria-label="Try again to generate sprint with AI"
              className="rounded-lg border border-amber-600/30 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-white dark:bg-slate-900 dark:text-amber-200"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={onUseTemplate}
              aria-label="Keep using template sprint"
              className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-500"
            >
              Use template
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div
          className="mt-5 space-y-3"
          aria-busy="true"
          aria-label="Generating 7-day plan"
        >
          <div className="h-16 animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
          <div className="grid gap-3 md:grid-cols-2">
            <div className="h-44 animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
            <div className="h-44 animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
          </div>
        </div>
      )}

      {!loading && data && (
        <div className="mt-5 space-y-6">
          <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="gradient-bg rounded-lg px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                Focus: {data.sprint.focusSkill}
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {data.sprint.microProjectTitle}
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {data.sprint.microProjectDescription}
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  7-Day Execution Timeline
                </h3>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {checkedDays.length}/7 days
                </span>
              </div>
              <ol className="relative mt-3 space-y-2.5 border-l border-slate-200 pl-4 dark:border-slate-800">
                {data.sprint.dailyPlan.map((step, idx) => {
                  const done = checkedDays.includes(idx);
                  return (
                    <li key={idx} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[21px] top-2.5 h-2.5 w-2.5 rounded-full border-2 ${
                          done
                            ? "border-emerald-500 bg-emerald-500"
                            : "border-violet-500 bg-white dark:bg-slate-950"
                        }`}
                      />
                      <label
                        htmlFor={`sprint-day-${idx}`}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                          done
                            ? "border-emerald-500/30 bg-emerald-500/5 text-slate-500 line-through dark:text-slate-400"
                            : "border-slate-200/80 bg-white/60 text-slate-800 hover:border-violet-400/50 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
                        }`}
                      >
                        <input
                          id={`sprint-day-${idx}`}
                          type="checkbox"
                          checked={done}
                          onChange={() => onToggleDay(idx)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-2 focus:ring-violet-500 dark:border-slate-700 dark:bg-slate-900"
                        />
                        <span className="leading-relaxed">{step}</span>
                      </label>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Before / After Resume Bullets
              </h3>

              <div className="mt-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                  Before (Generic)
                </span>
                <p className="mt-1 text-slate-700 dark:text-slate-300">
                  {resumeSampleLine ||
                    "Built a web app and styled the interface with CSS."}
                </p>
              </div>

              <div className="mt-3 space-y-2.5">
                {data.sprint.resumeBulletRewrites.map((bullet, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        After • Rewrite #{idx + 1}
                      </span>
                      <button
                        type="button"
                        aria-label={`Copy resume bullet rewrite ${idx + 1}`}
                        onClick={() => void handleCopy(bullet, idx)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {copiedIdx === idx ? "Copied ✓" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-slate-800 dark:text-slate-200">
                      {bullet}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
