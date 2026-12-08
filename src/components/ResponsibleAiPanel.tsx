"use client";

export function ResponsibleAiPanel() {
  return (
    <section
      aria-labelledby="responsible-ai-heading"
      className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
    >
      <h2
        id="responsible-ai-heading"
        className="text-sm font-semibold text-slate-900 dark:text-slate-100"
      >
        Responsible AI, Privacy & Transparency
      </h2>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        <li>
          <strong className="text-slate-900 dark:text-slate-100">Deterministic Core:</strong>{" "}
          Skill extraction, ATS keyword matching, and Readiness Scores use transparent rules—never black-box rejection.
        </li>
        <li>
          <strong className="text-slate-900 dark:text-slate-100">PII Redaction:</strong>{" "}
          Emails and phone numbers are stripped from resume text and answers before any server-side Gemini call.
        </li>
        <li>
          <strong className="text-slate-900 dark:text-slate-100">Local-Only Data:</strong>{" "}
          No accounts or database. Your JD, resume, and weekly prep progress stay in browser localStorage.
        </li>
        <li>
          <strong className="text-slate-900 dark:text-slate-100">Graceful Fallbacks:</strong>{" "}
          If AI quota is reached or unavailable, PlacementPilot switches to clearly labelled template fallbacks.
        </li>
      </ul>
    </section>
  );
}
