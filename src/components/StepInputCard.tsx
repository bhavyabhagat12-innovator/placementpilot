"use client";

import { MAX_JD_CHARS, MAX_RESUME_CHARS } from "@/lib/llm/schemas";
import { TARGET_ROLES, type TargetRole } from "@/lib/types";

interface StepInputCardProps {
  targetRole: TargetRole;
  jdText: string;
  resumeText: string;
  formError: string | null;
  loading: boolean;
  onChangeRole: (role: TargetRole) => void;
  onChangeJd: (val: string) => void;
  onChangeResume: (val: string) => void;
  onRun: () => void;
  onLoadDemo: () => void;
}

export function StepInputCard({
  targetRole,
  jdText,
  resumeText,
  formError,
  loading,
  onChangeRole,
  onChangeJd,
  onChangeResume,
  onRun,
  onLoadDemo,
}: StepInputCardProps) {
  return (
    <section
      id="input-section"
      aria-labelledby="simulator-input-heading"
      className="glass-card scroll-mt-20 p-6 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="simulator-input-heading"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            1. Paste Job Description &amp; Resume
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Pick your target role and paste both texts. Emails and phone numbers are redacted before AI calls.
          </p>
        </div>

        <button
          type="button"
          aria-label="Fill form with demo JD and resume and run"
          onClick={onLoadDemo}
          className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-3.5 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:text-violet-300"
        >
          Run demo in 1 click
        </button>
      </div>

      <div className="mt-4">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          Target Role
        </span>
        <div
          className="mt-2 flex flex-wrap gap-2"
          role="radiogroup"
          aria-label="Target Role"
        >
          {TARGET_ROLES.map((role) => {
            const selected = targetRole === role;
            return (
              <button
                key={role}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`Select target role ${role}`}
                onClick={() => onChangeRole(role)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${
                  selected
                    ? "gradient-bg text-white shadow-sm"
                    : "border border-slate-200 bg-white/70 text-slate-700 hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {role}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="jd-input"
              className="text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Job Description (JD)
            </label>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {jdText.length}/{MAX_JD_CHARS}
            </span>
          </div>
          <textarea
            id="jd-input"
            rows={6}
            maxLength={MAX_JD_CHARS}
            value={jdText}
            onChange={(e) => onChangeJd(e.target.value)}
            placeholder="Paste required & nice-to-have skills from the campus drive JD..."
            className="mt-1.5 w-full rounded-2xl border border-slate-300 bg-white/80 px-4 py-3 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="resume-input"
              className="text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Resume / Project List
            </label>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {resumeText.length}/{MAX_RESUME_CHARS}
            </span>
          </div>
          <textarea
            id="resume-input"
            rows={6}
            maxLength={MAX_RESUME_CHARS}
            value={resumeText}
            onChange={(e) => onChangeResume(e.target.value)}
            placeholder="Paste your skills, projects, and internship bullets..."
            className="mt-1.5 w-full rounded-2xl border border-slate-300 bg-white/80 px-4 py-3 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
          />
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
        >
          <span>{formError}</span>
          <button
            type="button"
            aria-label="Fill demo data to fix empty form"
            onClick={onLoadDemo}
            className="rounded-lg bg-rose-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          >
            Try demo instead
          </button>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Instant deterministic skill scan + 1 cached AI call (with automatic template fallback).
        </p>
        <button
          type="button"
          data-testid="run-analysis"
          disabled={loading}
          aria-label="Analyze skill gaps and generate 7-day plan"
          onClick={onRun}
          className="gradient-bg inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Analyze Gaps & Build Plan →"}
        </button>
      </div>
    </section>
  );
}
