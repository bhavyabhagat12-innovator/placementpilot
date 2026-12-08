"use client";

import type { GapAnalysis } from "@/lib/types";

interface GapChipsCardProps {
  analysis: GapAnalysis;
}

export function GapChipsCard({ analysis }: GapChipsCardProps) {
  return (
    <section
      aria-labelledby="gap-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="gap-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            JD Skill Gap & ATS Keyword Check
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Deterministic taxonomy matching with alias normalization (e.g. JS → JavaScript)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            Skill Match: {analysis.matchPercent}%
          </span>
          <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            ATS Hit: {analysis.ats.hitRate}%
          </span>
        </div>
      </div>

      {analysis.noKnownSkillsInJd && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          No recognized technical skills were detected in this JD. Add specific stack terms (e.g. TypeScript, PostgreSQL, Docker) for sharper gap diagnostics.
        </div>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Matched Skills ({analysis.matchedSkills.length})
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {analysis.matchedSkills.length > 0 ? (
              analysis.matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
                >
                  ✓ {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                None matched yet
              </span>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
            Missing Must-Haves ({analysis.missingMustHaves.length})
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {analysis.missingMustHaves.length > 0 ? (
              analysis.missingMustHaves.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300"
                >
                  ✕ {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                No missing must-haves
              </span>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Missing Nice-to-Haves ({analysis.missingNiceToHaves.length})
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {analysis.missingNiceToHaves.length > 0 ? (
              analysis.missingNiceToHaves.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
                >
                  + {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                None
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          ATS Keyword Breakdown
        </h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Hit Keywords ({analysis.ats.hitKeywords.length})
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {analysis.ats.hitKeywords.length > 0 ? (
                analysis.ats.hitKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {kw}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">None</span>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Missed Keywords ({analysis.ats.missedKeywords.length})
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {analysis.ats.missedKeywords.length > 0 ? (
                analysis.ats.missedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md border border-dashed border-rose-300 bg-rose-50/60 px-2 py-0.5 font-mono text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-300"
                  >
                    {kw}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">None missed</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
