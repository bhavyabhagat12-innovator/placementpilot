"use client";

import { useState } from "react";
import type { GapAnalysis } from "@/lib/types";
import { KeywordHighlightView } from "./KeywordHighlightView";

type FilterMode = "all" | "matched" | "missing";

interface SelectedChip {
  skill: string;
  status: "matched" | "must-have" | "nice-to-have";
}

interface GapChipsCardProps {
  analysis: GapAnalysis | null;
  jdText: string;
  onRunDemo: () => void;
}

export function GapChipsCard({
  analysis,
  jdText,
  onRunDemo,
}: GapChipsCardProps) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [selected, setSelected] = useState<SelectedChip | null>(null);

  if (!analysis) {
    return (
      <section
        id="gaps-section"
        data-testid="gap-list"
        aria-labelledby="gap-heading"
        className="glass-card scroll-mt-20 p-6 shadow-sm sm:p-7"
      >
        <h2
          id="gap-heading"
          className="text-lg font-bold text-slate-900 dark:text-white"
        >
          2. Skill Gap &amp; Keyword Check
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          See which required skills you have, which ones you are missing, and which JD keywords are hit.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-900/50">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Paste a JD and resume above, or run the demo to see your skill gaps immediately.
          </p>
          <button
            type="button"
            onClick={onRunDemo}
            aria-label="Run demo to see skill gaps"
            className="gradient-bg rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
          >
            Run demo to see this
          </button>
        </div>
      </section>
    );
  }

  const showMatched = filter === "all" || filter === "matched";
  const showMissing = filter === "all" || filter === "missing";

  function getChipAdvice(chip: SelectedChip) {
    if (chip.status === "matched") {
      return {
        why: `${chip.skill} is present in both the JD and your profile, helping pass automated ATS screening.`,
        fix: `Keep ${chip.skill} prominent in your top project bullet with a concrete metric.`,
      };
    }
    if (chip.status === "must-have") {
      return {
        why: `${chip.skill} is listed as a core requirement for ${analysis?.targetRole}. Missing must-haves are the #1 reason resumes get filtered out.`,
        fix: `Build a focused 2-day micro-feature using ${chip.skill}, push it to GitHub, and add 1 quantified bullet to your resume.`,
      };
    }
    return {
      why: `${chip.skill} is a preferred differentiator that helps you stand out among shortlisted campus candidates.`,
      fix: `Complete a quick hands-on tutorial or integrate ${chip.skill} into an existing project README.`,
    };
  }

  const missingMustSummary =
    analysis.missingMustHaves.length > 0
      ? analysis.missingMustHaves.join(", ")
      : "None";

  return (
    <section
      id="gaps-section"
      data-testid="gap-list"
      aria-labelledby="gap-heading"
      className="glass-card scroll-mt-20 p-6 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="gap-heading"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            2. Skill Gap &amp; Keyword Check
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Click any skill chip to see why it matters and how to fix it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border border-violet-500/25 bg-violet-500/10 px-3 py-1 font-mono text-xs font-semibold text-violet-700 dark:text-violet-300">
            Match: {analysis.matchPercent}%
          </span>
          <span className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-300">
            ATS Hit: {analysis.ats.hitRate}%
          </span>
        </div>
      </div>

      {/* Plain-English text summary alongside visuals */}
      <p className="mt-3 rounded-xl border border-slate-200/80 bg-slate-100/70 px-3.5 py-2 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
        Match: {analysis.matchPercent}%. Skills you have: {analysis.matchedSkills.length}. Missing must-haves: {missingMustSummary}.
      </p>

      {/* Filter Toggles */}
      <div
        className="mt-4 inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/80"
        role="group"
        aria-label="Filter skill chips"
      >
        {(
          [
            { id: "all", label: "All" },
            { id: "matched", label: `Skills you have (${analysis.matchedSkills.length})` },
            {
              id: "missing",
              label: `Skills you are missing (${analysis.missingMustHaves.length + analysis.missingNiceToHaves.length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            aria-pressed={filter === tab.id}
            aria-label={`Filter chips: ${tab.label}`}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${
              filter === tab.id
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {analysis.noKnownSkillsInJd && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200"
        >
          No recognized technical skills were detected in this JD. Add specific stack terms (e.g. TypeScript, PostgreSQL, Docker) for sharper diagnostics.
        </div>
      )}

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {showMatched && (
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Skills you have ({analysis.matchedSkills.length})
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {analysis.matchedSkills.length > 0 ? (
                analysis.matchedSkills.map((skill) => {
                  const isSelected = selected?.skill === skill;
                  return (
                    <button
                      key={skill}
                      type="button"
                      aria-label={`Inspect matched skill ${skill}`}
                      onClick={() =>
                        setSelected(isSelected ? null : { skill, status: "matched" })
                      }
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-500/25 text-emerald-900 ring-2 ring-emerald-500/40 dark:text-emerald-100"
                          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300"
                      }`}
                    >
                      ✓ {skill}
                    </button>
                  );
                })
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  None matched yet
                </span>
              )}
            </div>
          </div>
        )}

        {showMissing && (
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
              Skills you are missing — Must-have ({analysis.missingMustHaves.length})
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {analysis.missingMustHaves.length > 0 ? (
                analysis.missingMustHaves.map((skill) => {
                  const isSelected = selected?.skill === skill;
                  return (
                    <button
                      key={skill}
                      type="button"
                      aria-label={`Inspect missing must-have skill ${skill}`}
                      onClick={() =>
                        setSelected(isSelected ? null : { skill, status: "must-have" })
                      }
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${
                        isSelected
                          ? "border-rose-500 bg-rose-500/25 text-rose-900 ring-2 ring-rose-500/40 dark:text-rose-100"
                          : "border-rose-500/30 bg-rose-500/10 text-rose-800 hover:bg-rose-500/20 dark:text-rose-300"
                      }`}
                    >
                      ✕ {skill}
                    </button>
                  );
                })
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Zero missing must-haves
                </span>
              )}
            </div>
          </div>
        )}

        {showMissing && (
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Nice-to-have skills ({analysis.missingNiceToHaves.length})
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {analysis.missingNiceToHaves.length > 0 ? (
                analysis.missingNiceToHaves.map((skill) => {
                  const isSelected = selected?.skill === skill;
                  return (
                    <button
                      key={skill}
                      type="button"
                      aria-label={`Inspect nice-to-have skill ${skill}`}
                      onClick={() =>
                        setSelected(isSelected ? null : { skill, status: "nice-to-have" })
                      }
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                        isSelected
                          ? "border-amber-500 bg-amber-500/25 text-amber-900 ring-2 ring-amber-500/40 dark:text-amber-100"
                          : "border-amber-500/30 bg-amber-500/10 text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
                      }`}
                    >
                      + {skill}
                    </button>
                  );
                })
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">None</span>
              )}
            </div>
          </div>
        )}
      </div>

      {selected && (
        <div
          role="region"
          aria-label={`Details for ${selected.skill}`}
          className="mt-4 rounded-xl border border-violet-500/30 bg-violet-500/5 p-4 text-xs dark:bg-violet-950/25"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-900 dark:text-white">
              {selected.skill} —{" "}
              <span className="capitalize text-violet-600 dark:text-violet-300">
                {selected.status.replace("-", " ")}
              </span>
            </span>
            <button
              type="button"
              aria-label={`Close details for ${selected.skill}`}
              onClick={() => setSelected(null)}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
              Close ✕
            </button>
          </div>
          <p className="mt-1.5 text-slate-700 dark:text-slate-300">
            <strong>Why it matters:</strong> {getChipAdvice(selected).why}
          </p>
          <p className="mt-1 text-slate-700 dark:text-slate-300">
            <strong>Suggested fix:</strong> {getChipAdvice(selected).fix}
          </p>
        </div>
      )}

      <KeywordHighlightView
        jdText={jdText}
        hitKeywords={analysis.ats.hitKeywords}
        missedKeywords={analysis.ats.missedKeywords}
      />
    </section>
  );
}
