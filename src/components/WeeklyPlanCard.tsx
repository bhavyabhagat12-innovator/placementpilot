"use client";

import type { PrepCategory, PrepTask } from "@/lib/types";

interface WeeklyPlanCardProps {
  tasks: PrepTask[];
  onToggleTask: (taskId: string) => void;
}

const CATEGORY_LABELS: Record<PrepCategory, string> = {
  dsa: "DSA",
  aptitude: "Aptitude & CS",
  projects: "Projects & Resume",
};

export function WeeklyPlanCard({ tasks, onToggleTask }: WeeklyPlanCardProps) {
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <section
      aria-labelledby="weekly-plan-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="weekly-plan-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Weekly Gap-Prioritised Prep Plan
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Progress is saved in your browser localStorage and updates your Readiness Score live.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
          {completedCount} / {tasks.length} done
        </span>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {(["dsa", "aptitude", "projects"] as PrepCategory[]).map((cat) => {
          const catTasks = tasks.filter((t) => t.category === cat);
          return (
            <div
              key={cat}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40"
            >
              <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                {CATEGORY_LABELS[cat]}
              </h3>
              <ul className="mt-3 space-y-3">
                {catTasks.map((task) => (
                  <li key={task.id} className="flex items-start gap-2.5">
                    <input
                      id={`task-${task.id}`}
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <label
                      htmlFor={`task-${task.id}`}
                      className="flex-1 cursor-pointer text-xs leading-relaxed"
                    >
                      <span
                        className={`block font-medium ${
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
                          {task.priority === "high" ? "High priority" : "Medium"}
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
