"use client";

import type { SprintInterviewResponse } from "@/lib/types";

interface BridgeSprintCardProps {
  data: SprintInterviewResponse | null;
  loading: boolean;
  error: string | null;
}

export function BridgeSprintCard({
  data,
  loading,
  error,
}: BridgeSprintCardProps) {
  return (
    <section
      aria-labelledby="sprint-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="sprint-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            7-Day Bridge Sprint & Resume Rewrites
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            One targeted micro-project + 3 ATS-aligned resume bullet rewrites for your top gap.
          </p>
        </div>
        {data && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              data.source === "llm"
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                : "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
            }`}
          >
            {data.source === "llm"
              ? data.cached
                ? "AI · Cached"
                : "AI · Gemini"
              : "Template Fallback"}
          </span>
        )}
      </div>

      {data?.warning && (
        <div
          role="status"
          className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          {data.warning}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-4 space-y-2.5" aria-busy="true" aria-label="Generating 7-day bridge sprint">
          <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      )}

      {!loading && data && (
        <div className="mt-4 space-y-5">
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                Focus: {data.sprint.focusSkill}
              </span>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {data.sprint.microProjectTitle}
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {data.sprint.microProjectDescription}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                7-Day Execution Plan
              </h3>
              <ol className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {data.sprint.dailyPlan.map((step, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg bg-slate-50 px-3 py-1.5 dark:bg-slate-800/60"
                  >
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                3 Resume Bullet Rewrites
              </h3>
              <ul className="mt-2 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {data.sprint.resumeBulletRewrites.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    • {bullet}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
