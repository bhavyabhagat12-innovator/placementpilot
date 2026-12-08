"use client";

import { useState } from "react";
import { buildFallbackAnswerScore } from "@/lib/llm/fallback";
import type { AnswerScoreResponse, InterviewQuestion } from "@/lib/types";
import { MAX_ANSWER_CHARS } from "@/lib/llm/schemas";

interface MockPanelCardProps {
  questions: InterviewQuestion[];
  loadingQuestions: boolean;
  scores: Record<string, AnswerScoreResponse>;
  onScoreSaved: (questionId: string, score: AnswerScoreResponse) => void;
  onRunDemo: () => void;
}

function ScoreRing({
  label,
  value,
  stroke,
}: {
  label: string;
  value: number;
  stroke: string;
}) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(10, Math.max(0, value)) / 10) * c;

  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <svg className="h-12 w-12 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="none"
            strokeWidth="4"
            className="stroke-slate-200 dark:stroke-slate-800"
          />
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className={`${stroke} transition-all duration-500`}
          />
        </svg>
        <span className="absolute font-mono text-xs font-bold text-slate-900 dark:text-white">
          {value}
        </span>
      </div>
      <div>
        <span className="block text-[11px] font-semibold text-slate-800 dark:text-slate-200">
          {label}
        </span>
        <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
          out of 10
        </span>
      </div>
    </div>
  );
}

export function MockPanelCard({
  questions,
  loadingQuestions,
  scores,
  onScoreSaved,
  onRunDemo,
}: MockPanelCardProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [scoringId, setScoringId] = useState<string | null>(null);
  const [noticeById, setNoticeById] = useState<Record<string, string>>({});

  async function handleScore(q: InterviewQuestion, forceTemplate = false) {
    const answer = (answers[q.id] ?? "").trim();
    if (answer.length < 5) {
      setNoticeById((prev) => ({
        ...prev,
        [q.id]: "Please enter at least 5 characters before submitting.",
      }));
      return;
    }

    if (forceTemplate) {
      const fallback = buildFallbackAnswerScore(
        answer,
        q.targetGap,
        "Template mode active."
      );
      onScoreSaved(q.id, fallback);
      setNoticeById((prev) => ({ ...prev, [q.id]: "" }));
      return;
    }

    setScoringId(q.id);
    setNoticeById((prev) => ({ ...prev, [q.id]: "" }));

    try {
      const res = await fetch("/api/score-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q.question,
          targetGap: q.targetGap,
          answer,
        }),
      });
      if (!res.ok) {
        const fallback = buildFallbackAnswerScore(
          answer,
          q.targetGap,
          "Template mode (AI rate-limited or unavailable)."
        );
        onScoreSaved(q.id, fallback);
        return;
      }
      const json = (await res.json()) as AnswerScoreResponse;
      onScoreSaved(q.id, json);
    } catch {
      const fallback = buildFallbackAnswerScore(
        answer,
        q.targetGap,
        "Template mode (network unavailable)."
      );
      onScoreSaved(q.id, fallback);
    } finally {
      setScoringId(null);
    }
  }

  if (!loadingQuestions && questions.length === 0) {
    return (
      <section
        id="mock-section"
        aria-labelledby="mock-panel-heading"
        className="glass-card scroll-mt-20 p-6 shadow-sm sm:p-7"
      >
        <h2
          id="mock-panel-heading"
          className="text-lg font-bold text-slate-900 dark:text-white"
        >
          4. Practice interview
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Answer 3 technical questions based strictly on your missing skills and get Clarity &amp; Depth scores.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-900/50">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Run an analysis or click the demo button to unlock your 3 gap-targeted questions.
          </p>
          <button
            type="button"
            onClick={onRunDemo}
            aria-label="Run demo to see practice interview questions"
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
      id="mock-section"
      aria-labelledby="mock-panel-heading"
      className="glass-card scroll-mt-20 p-6 shadow-sm sm:p-7"
    >
      <div>
        <h2
          id="mock-panel-heading"
          className="text-lg font-bold text-slate-900 dark:text-white"
        >
          4. Practice interview
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Answer 3 questions grounded in your missing skills. Scored on Clarity (0–10) and Depth (0–10).
        </p>
      </div>

      {loadingQuestions && (
        <div
          className="mt-4 space-y-3"
          aria-busy="true"
          aria-label="Loading mock interview questions"
        >
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
        </div>
      )}

      {!loadingQuestions && questions.length > 0 && (
        <div className="mt-5 space-y-5">
          {questions.map((q, index) => {
            const currentAns = answers[q.id] ?? "";
            const scored = scores[q.id];
            const notice = noticeById[q.id];
            const isScoring = scoringId === q.id;

            return (
              <div
                key={q.id}
                data-testid={index === 0 ? "mock-question" : `mock-question-${index + 1}`}
                className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="flex items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="gradient-bg flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold text-white"
                  >
                    Q{index + 1}
                  </div>
                  <div className="max-w-2xl rounded-2xl rounded-tl-sm border border-violet-500/20 bg-violet-500/10 px-4 py-3">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                      Panelist • Gap: {q.targetGap}
                    </span>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                      {q.question}
                    </p>
                  </div>
                </div>

                <div className="pl-0 sm:pl-11">
                  <label htmlFor={`answer-${q.id}`} className="sr-only">
                    Your answer to question {index + 1}
                  </label>
                  <textarea
                    id={`answer-${q.id}`}
                    rows={3}
                    maxLength={MAX_ANSWER_CHARS}
                    value={currentAns}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Type your answer (architecture, trade-offs, edge cases)..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {currentAns.length}/{MAX_ANSWER_CHARS} chars
                    </span>
                    <button
                      type="button"
                      disabled={isScoring}
                      aria-label={`Submit answer for question ${index + 1}`}
                      onClick={() => void handleScore(q, false)}
                      className="gradient-bg rounded-xl px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 disabled:opacity-50"
                    >
                      {isScoring
                        ? "Evaluating..."
                        : scored
                          ? "Re-score Answer"
                          : "Submit Answer"}
                    </button>
                  </div>

                  {isScoring && (
                    <div
                      className="mt-3 inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900"
                      aria-live="polite"
                    >
                      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-violet-500" />
                      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-violet-500" />
                      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-violet-500" />
                      <span className="ml-1 text-[11px] text-slate-600 dark:text-slate-400">
                        Panelist reviewing...
                      </span>
                    </div>
                  )}

                  {notice && (
                    <p
                      role="alert"
                      className="mt-2 text-xs text-rose-600 dark:text-rose-400"
                    >
                      {notice}
                    </p>
                  )}

                  {scored && !isScoring && (
                    <div className="mt-3 rounded-2xl border border-slate-200 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-900/90">
                      {scored.source === "fallback" && (
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800 dark:text-amber-200">
                            Template mode
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              aria-label={`Try scoring question ${index + 1} again`}
                              onClick={() => void handleScore(q, false)}
                              className="text-[11px] font-semibold text-violet-600 underline dark:text-violet-400"
                            >
                              Try again
                            </button>
                            <button
                              type="button"
                              aria-label={`Use template score for question ${index + 1}`}
                              onClick={() => void handleScore(q, true)}
                              className="text-[11px] font-semibold text-slate-600 underline dark:text-slate-400"
                            >
                              Use template
                            </button>
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-6">
                        <ScoreRing
                          label="Clarity"
                          value={scored.clarity}
                          stroke="stroke-violet-500"
                        />
                        <ScoreRing
                          label="Depth"
                          value={scored.depth}
                          stroke="stroke-cyan-500"
                        />
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {scored.feedback}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
