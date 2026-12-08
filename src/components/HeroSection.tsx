"use client";

interface HeroSectionProps {
  onTryDemo: () => void;
  onStartOwn: () => void;
}

export function HeroSection({ onTryDemo, onStartOwn }: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 px-6 py-12 text-center shadow-sm dark:border-slate-800/80 dark:bg-[#090e1a]/90 sm:px-10 sm:py-16"
    >
      {/* Ambient violet-to-cyan glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-600/20 via-fuchsia-500/10 to-cyan-500/20 blur-3xl dark:from-violet-600/25 dark:to-cyan-500/25"
      />

      <div className="relative mx-auto max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-violet-700 uppercase dark:text-violet-300">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
          Campus &amp; Industries • JD-Gap Simulator
        </div>

        <h2
          id="hero-heading"
          className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1] dark:text-white"
        >
          Paste a JD. See why you&apos;d get filtered.{" "}
          <span className="gradient-text block sm:inline">Fix it in 7 days.</span>
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Stop guessing why campus shortlists reject your resume. PlacementPilot runs a
          deterministic skill-gap &amp; ATS audit, builds a 7-day bridge sprint, and tests
          you with a mock technical panelist.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onTryDemo}
            className="gradient-bg inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
          >
            Try with demo data
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            onClick={onStartOwn}
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white/90 px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            Start with my own JD
          </button>
        </div>
      </div>
    </section>
  );
}
