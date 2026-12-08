"use client";

import { useEffect, useState } from "react";
import type { ReadinessResult } from "@/lib/types";
import { ConfettiCelebration } from "./ConfettiCelebration";

interface ReadinessGaugeProps {
  readiness: ReadinessResult;
}

export function ReadinessGauge({ readiness }: ReadinessGaugeProps) {
  const { totalScore, breakdown } = readiness;
  const [displayScore, setDisplayScore] = useState(totalScore);
  const [expanded, setExpanded] = useState(false);

  // Smooth count-up animation when totalScore changes
  useEffect(() => {
    const start = displayScore;
    const end = totalScore;
    if (start === end) return;

    let frameId = 0;
    const duration = 450;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalScore]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (totalScore / 100) * circumference;
  const isCelebrating = totalScore >= 70;

  const tier =
    totalScore >= 70
      ? {
          label: "Drive Ready",
          badge: "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
          stroke: "stroke-emerald-500",
        }
      : totalScore >= 45
        ? {
            label: "Building Momentum",
            badge: "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
            stroke: "stroke-amber-500",
          }
        : {
            label: "High Gap Risk",
            badge: "border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-300",
            stroke: "stroke-rose-500",
          };

  return (
    <section
      aria-labelledby="readiness-heading"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className="glass-card relative overflow-hidden p-6 shadow-sm sm:p-7"
    >
      <ConfettiCelebration active={isCelebrating} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="readiness-heading"
            className="text-base font-bold text-slate-900 dark:text-white"
          >
            Placement Readiness Score
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {isCelebrating
              ? "🎉 70%+ threshold crossed — you are shortlist-ready!"
              : "Cross 70% by completing weekly tasks & mock answers."}
          </p>
        </div>

        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${tier.badge}`}
        >
          {tier.label}
        </span>
      </div>

      <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
        <div
          className="relative flex h-36 w-36 shrink-0 items-center justify-center"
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
            <span className="font-mono text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {displayScore}
            </span>
            <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
              / 100
            </span>
          </div>
        </div>

        <div className="w-full flex-1">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Weighted Formula Breakdown</span>
            <span className="font-mono text-[11px] text-violet-600 dark:text-violet-400">
              {expanded ? "Hide ▲" : "Inspect ▼"}
            </span>
          </button>

          {expanded && (
            <ul
              className="mt-3 space-y-2.5"
              aria-label="Readiness score breakdown"
            >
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
                      className="gradient-bg h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
