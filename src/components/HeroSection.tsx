"use client";

interface HeroSectionProps {
  onTryDemo: () => void;
  onUseOwnJd: () => void;
}

export function HeroSection({ onTryDemo, onUseOwnJd }: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative max-h-[40vh] overflow-hidden rounded-3xl border border-slate-200/80 bg-white/85 px-6 py-7 text-center shadow-sm dark:border-slate-800/80 dark:bg-[#090e1a]/90 sm:px-10 sm:py-9"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[32rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-600/20 via-fuchsia-500/10 to-cyan-500/20 blur-3xl dark:from-violet-600/25 dark:to-cyan-500/25"
      />

      <div className="relative mx-auto max-w-3xl">
        <h1
          id="hero-heading"
          className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          See why your resume gets filtered,{" "}
          <span className="gradient-text">and fix it</span>
        </h1>

        <p className="mx-auto mt-2.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Compare your resume to any job description, get a 7-day fix-it plan, and practice gap-based interview questions.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-testid="demo-button"
            aria-label="Try demo in 1 click with sample JD and resume"
            onClick={onTryDemo}
            className="gradient-bg inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
          >
            Try demo (1 click)
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            aria-label="Scroll to input form to use my own job description"
            onClick={onUseOwnJd}
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            Use my own JD
          </button>
        </div>
      </div>
    </section>
  );
}
