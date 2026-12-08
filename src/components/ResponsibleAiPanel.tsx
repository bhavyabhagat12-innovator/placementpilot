"use client";

export function ResponsibleAiPanel() {
  return (
    <section
      aria-labelledby="responsible-ai-heading"
      className="glass-card p-5 text-xs text-slate-700 dark:text-slate-300"
    >
      <h2
        id="responsible-ai-heading"
        className="text-sm font-bold text-slate-900 dark:text-white"
      >
        Responsible AI, Privacy &amp; Transparency
      </h2>
      <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
        <li>
          <strong className="text-slate-900 dark:text-white">Deterministic Core:</strong>{" "}
          Skill extraction, ATS keyword matching, and Readiness Scores use transparent rules—never black-box rejection.
        </li>
        <li>
          <strong className="text-slate-900 dark:text-white">PII Redaction:</strong>{" "}
          Emails and phone numbers are stripped from resume text and answers before any server-side Gemini call.
        </li>
        <li>
          <strong className="text-slate-900 dark:text-white">Local-Only Data:</strong>{" "}
          No accounts or database. Your JD, resume, and weekly prep progress stay in browser localStorage.
        </li>
        <li>
          <strong className="text-slate-900 dark:text-white">Graceful Fallbacks:</strong>{" "}
          If AI quota is reached or unavailable, PlacementPilot switches to clearly labelled template fallbacks.
        </li>
      </ul>
    </section>
  );
}
