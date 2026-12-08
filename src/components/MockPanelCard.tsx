"use client";

import { useState } from "react";
import type { AnswerScoreResponse, InterviewQuestion } from "@/lib/types";
import { MAX_ANSWER_CHARS } from "@/lib/llm/schemas";

interface MockPanelCardProps {
  questions: InterviewQuestion[];
  loadingQuestions: boolean;
  scores: Record<string, AnswerScoreResponse>;
  onScoreSaved: (questionId: string, score: AnswerScoreResponse) => void;
}

export function MockPanelCard({
  questions,
  loadingQuestions,
  scores,
  onScoreSaved,
}: MockPanelCardProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [scoringId, setScoringId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});

  async function handleScore(q: InterviewQuestion) {
    const answer = (answers[q.id] ?? "").trim();
    if (answer.length < 5) {
      setErrorById((prev) => ({
        ...prev,
        [q.id]: "Please enter at least 5 characters before submitting.",
      }));
      return;
    }

    setScoringId(q.id);
    setErrorById((prev) => ({ ...prev, [q.id]: "" }));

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
      const json = await res.json();
      if (!res.ok) {
        setErrorById((prev) => ({
          ...prev,
          [q.id]: json.error ?? "Failed to score answer.",
        }));
        return;
      }
      onScoreSaved(q.id, json as AnswerScoreResponse);
    } catch {
      setErrorById((prev) => ({
        ...prev,
        [q.id]: "Network error while scoring your answer.",
      }));
    } finally {
      setScoringId(null);
    }
  }

  return (
    <section
      aria-labelledby="mock-panel-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div>
        <h2
          id="mock-panel-heading"
          className="text-base font-semibold text-slate-900 dark:text-slate-100"
        >
          Mock Technical Panelist (3 Gap Questions)
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Questions target only your resume-vs-JD gaps. Scored on Clarity (0–10) and Depth (0–10).
        </p>
      </div>

      {loadingQuestions && (
        <div className="mt-4 space-y-3" aria-busy="true" aria-label="Loading mock interview questions">
          <div className="h-20 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-20 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      )}

      {!loadingQuestions && questions.length > 0 && (
        <div className="mt-4 space-y-4">
          {questions.map((q, index) => {
            const currentAns = answers[q.id] ?? "";
            const scored = scores[q.id];
            const err = errorById[q.id];
            const isScoring = scoringId === q.id;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                    Question {index + 1} · Gap: {q.targetGap}
                  </span>
                  {scored && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Clarity {scored.clarity}/10 · Depth {scored.depth}/10
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {q.question}
                </p>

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
                  placeholder="Type your concise technical answer (architecture, trade-offs, edge cases)..."
                  className="mt-2.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {currentAns.length}/{MAX_ANSWER_CHARS} chars
                  </span>
                  <button
                    type="button"
                    disabled={isScoring}
                    onClick={() => handleScore(q)}
                    className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50"
                  >
                    {isScoring ? "Scoring..." : scored ? "Re-score Answer" : "Score Answer"}
                  </button>
                </div>

                {err && (
                  <p role="alert" className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                    {err}
                  </p>
                )}

                {scored && (
                  <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      Panel Feedback ({scored.source === "fallback" ? "Fallback" : "Gemini"}):
                    </p>
                    <p className="mt-1">{scored.feedback}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
