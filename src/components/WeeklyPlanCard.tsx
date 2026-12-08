"use client";

import type { PrepCategory, PrepTask } from "@/lib/types";

interface WeeklyPlanCardProps {
  tasks: PrepTask[];
  onToggleTask: (taskId: string) => void;
  onRunDemo: () => void;
}

const CATEGORY_META: Record<
  PrepCategory,
  { label: string; stroke: string }
> = {
  dsa: { label: "DSA", stroke: "stroke-violet-500" },
  aptitude: { label: "Aptitude & CS", stroke: "stroke-cyan-500" },
  projects: { label: "Projects & Resume", stroke: "stroke-emerald-500" },
};

function MiniRing({ percent, stroke }: { percent: number; stroke: string }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  return (
    <div className="relative flex h-10 w-10 items-center justify-center">
      <svg className="h-10 w-10 -rotate-90" viewBox="0 0 38 38" aria-hidden="true">
        <circle
          cx="19"
          cy="19"
          r={r}
          fill="none"
          strokeWidth="4"
          className="stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx="19"
          cy="19"
          r={r}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className={`${stroke} transition-all duration-500`}
        />
      </svg>
      <span className="absolute font-mono text-[10px] font-bold text-slate-800 dark:text-slate-200">
        {percent}%
      </span>
    </div>
  );
}

export function WeeklyPlanCard({
  tasks,
  onToggleTask,
  onRunDemo,
}: WeeklyPlanCardProps) {
  if (tasks.length === 0) {
    return (
      <section
        aria-labelledby="weekly-plan-heading"
        className="glass-card p-6 shadow-sm sm:p-7"
      >
        <h2
          id="weekly-plan-heading"
          className="text-base font-bold text-slate-900 dark:text-white"
        >
          Weekly Prep Checklist
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          DSA, aptitude, and project tasks prioritized by your skill gaps.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-900/50">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            No tasks generated yet. Run the demo or analyze your JD to unlock your checklist.
          </p>
          <button
            type="button"
            onClick={onRunDemo}
            aria-label="Run demo to see weekly prep checklist"
            className="gradient-bg rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
          >
            Run demo to see this
          </button>
        </div>
      </section>
    );
  }

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <section
      aria-labelledby="weekly-plan-heading"
      className="glass-card p-6 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="weekly-plan-heading"
            className="text-base font-bold text-slate-900 dark:text-white"
          >
            Weekly Prep Checklist
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Check off tasks to save progress in localStorage and raise your readiness score live.
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          {completedCount}/{tasks.length} complete
        </span>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {(["dsa", "aptitude", "projects"] as PrepCategory[]).map((cat) => {
          const catTasks = tasks.filter((t) => t.category === cat);
          const done = catTasks.filter((t) => t.completed).length;
          const pct =
            catTasks.length === 0 ? 0 : Math.round((done / catTasks.length) * 100);
          const meta = CATEGORY_META[cat];

          return (
            <div
              key={cat}
              className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-950/50"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  {meta.label}
                </h3>
                <MiniRing percent={pct} stroke={meta.stroke} />
              </div>

              <ul className="mt-3 space-y-2.5">
                {catTasks.map((task) => (
                  <li key={task.id} className="flex items-start gap-2.5">
                    <input
                      id={`task-${task.id}`}
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-2 focus:ring-violet-500 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <label
                      htmlFor={`task-${task.id}`}
                      className="flex-1 cursor-pointer text-xs leading-relaxed"
                    >
                      <span
                        className={`block font-medium transition ${
                          task.completed
                            ? "text-slate-400 line-through dark:text-slate-500"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-600 dark:text-slate-400">
                        {task.reason} ·{" "}
                        <span className="font-semibold">
                          {task.priority === "high" ? "High" : "Med"}
                        </span>{" "}
                        · {task.estimatedMins}m
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
