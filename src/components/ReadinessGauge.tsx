"use client";

import type { ReadinessResult } from "@/lib/types";

interface ReadinessGaugeProps {
  readiness: ReadinessResult;
}

export function ReadinessGauge({ readiness }: ReadinessGaugeProps) {
  const { totalScore, breakdown } = readiness;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (totalScore / 100) * circumference;

  const tier =
    totalScore >= 75
      ? { label: "Drive Ready", color: "text-emerald-600 dark:text-emerald-400", stroke: "stroke-emerald-500" }
      : totalScore >= 50
        ? { label: "Building Momentum", color: "text-amber-600 dark:text-amber-400", stroke: "stroke-amber-500" }
        : { label: "High Gap Risk", color: "text-rose-600 dark:text-rose-400", stroke: "stroke-rose-500" };

  return (
    <section
      aria-labelledby="readiness-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="readiness-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Placement Readiness Score
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Transparent formula: JD 40% + DSA 20% + Aptitude 15% + Projects 15% + Mock 10%
          </p>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tier.color} bg-slate-100 dark:bg-slate-800`}
        >
          {tier.label}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-[auto_1fr]">
        <div
          className="relative mx-auto flex h-36 w-36 items-center justify-center"
          role="img"
          aria-label={`Readiness score ${totalScore} out of 100 (${tier.label})`}
        >
          <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              strokeWidth="12"
              className="stroke-slate-200 dark:stroke-slate-800"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`${tier.stroke} transition-all duration-500`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {totalScore}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              / 100
            </span>
          </div>
        </div>

        <ul className="space-y-2.5" aria-label="Readiness score breakdown">
          {breakdown.map((item) => (
            <li key={item.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {item.label}{" "}
                  <span className="text-slate-500 dark:text-slate-400">
                    ({Math.round(item.weight * 100)}%)
                  </span>
                </span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {item.score}% → +{item.weightedContribution}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-400"
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
